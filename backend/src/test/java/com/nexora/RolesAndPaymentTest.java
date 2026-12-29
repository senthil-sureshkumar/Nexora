package com.nexora;

import com.jayway.jsonpath.JsonPath;
import com.nexora.payment.RazorpayClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.HexFormat;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class RolesAndPaymentTest {
    @Autowired MockMvc mvc;
    @MockitoSpyBean RazorpayClient razorpay;

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder b, String body) {
        return b.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private String body(MockHttpServletRequestBuilder b) throws Exception {
        return mvc.perform(b).andExpect(status().is2xxSuccessful()).andReturn().getResponse().getContentAsString();
    }

    private String login(String email, String password) throws Exception {
        return "Bearer " + JsonPath.<String>read(body(json(post("/api/auth/login"),
                "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}")), "$.token");
    }

    private String register(String email) throws Exception {
        return "Bearer " + JsonPath.<String>read(body(json(post("/api/auth/register"),
                "{\"name\":\"T\",\"email\":\"" + email + "\",\"password\":\"test-pass-123\"}")), "$.token");
    }

    private static String hmac(String message, String secret) throws Exception {
        var mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(message.getBytes()));
    }

    private int onlineOrder(String token, String razorpayOrderId) throws Exception {
        doReturn(razorpayOrderId).when(razorpay).createOrder(any(), any());
        int product = JsonPath.read(body(get("/api/products/running-shoes")), "$.id");
        String order = "{\"paymentMethod\":\"ONLINE\",\"items\":[{\"productId\":" + product + ",\"quantity\":1}],"
                + "\"address\":{\"fullName\":\"T\",\"street\":\"1 Test Road\",\"city\":\"Chennai\",\"postalCode\":\"600001\",\"phone\":\"9000000000\"}}";
        return JsonPath.read(body(json(post("/api/orders"), order).header("Authorization", token)), "$.id");
    }

    @Test
    void passwordChangeNeedsTheCurrentPassword() throws Exception {
        String person = register("password@example.test");
        String wrong = "{\"currentPassword\":\"not-my-password\",\"newPassword\":\"new-pass-456\"}";
        String right = "{\"currentPassword\":\"test-pass-123\",\"newPassword\":\"new-pass-456\"}";

        mvc.perform(json(put("/api/auth/password"), right)).andExpect(status().isUnauthorized());
        mvc.perform(json(put("/api/auth/password"), wrong).header("Authorization", person)).andExpect(status().isBadRequest());
        mvc.perform(json(put("/api/auth/password"), right).header("Authorization", person)).andExpect(status().isNoContent());

        login("password@example.test", "new-pass-456");
        mvc.perform(json(post("/api/auth/login"), "{\"email\":\"password@example.test\",\"password\":\"test-pass-123\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void staffHaveLimitedAccessAndRoleChangesApplyAtOnce() throws Exception {
        String admin = login("admin@nexora.local", "admin12345");
        String staff = login("staff@nexora.local", "staff12345");
        String person = register("promote@example.test");

        mvc.perform(get("/api/admin/orders").header("Authorization", staff)).andExpect(status().isOk());
        mvc.perform(get("/api/admin/users").header("Authorization", staff)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/admin/products/1").header("Authorization", staff)).andExpect(status().isForbidden());
        mvc.perform(json(patch("/api/admin/products/1/stock"), "{\"stock\":40}").header("Authorization", staff))
                .andExpect(status().isOk());

        int id = JsonPath.read(body(get("/api/auth/me").header("Authorization", person)), "$.id");
        mvc.perform(get("/api/admin/orders").header("Authorization", person)).andExpect(status().isForbidden());
        body(json(patch("/api/admin/users/" + id + "/role"), "{\"role\":\"STAFF\"}").header("Authorization", admin));
        mvc.perform(get("/api/admin/orders").header("Authorization", person)).andExpect(status().isOk());

        int adminId = JsonPath.read(body(get("/api/auth/me").header("Authorization", admin)), "$.id");
        mvc.perform(json(patch("/api/admin/users/" + adminId + "/role"), "{\"role\":\"CUSTOMER\"}")
                .header("Authorization", admin)).andExpect(status().isConflict());
    }

    @Test
    void onlinePaymentNeedsAValidSignature() throws Exception {
        String buyer = register("pay@example.test");
        String admin = login("admin@nexora.local", "admin12345");
        int id = onlineOrder(buyer, "order_A");

        mvc.perform(json(patch("/api/admin/orders/" + id + "/status"), "{\"status\":\"SHIPPED\"}")
                .header("Authorization", admin)).andExpect(status().isConflict());

        String verify = "/api/orders/" + id + "/payment/verify";
        mvc.perform(json(post(verify), "{\"razorpayPaymentId\":\"pay_1\",\"razorpaySignature\":\"forged\"}")
                .header("Authorization", buyer)).andExpect(status().isBadRequest());
        String good = hmac("order_A|pay_1", "fake-key-secret");
        mvc.perform(json(post(verify), "{\"razorpayPaymentId\":\"pay_1\",\"razorpaySignature\":\"" + good + "\"}")
                .header("Authorization", buyer)).andExpect(jsonPath("$.paymentStatus").value("PAID"));

        body(json(patch("/api/admin/orders/" + id + "/status"), "{\"status\":\"CANCELLED\"}").header("Authorization", admin));
        mvc.perform(get("/api/orders/" + id).header("Authorization", buyer))
                .andExpect(jsonPath("$.paymentStatus").value("REFUND_DUE"));
    }

    @Test
    void webhookMarksTheOrderPaidOnlyWhenSigned() throws Exception {
        String buyer = register("hook@example.test");
        int id = onlineOrder(buyer, "order_B");
        String event = "{\"event\":\"order.paid\",\"payload\":{\"order\":{\"entity\":{\"id\":\"order_B\"}},"
                + "\"payment\":{\"entity\":{\"id\":\"pay_2\"}}}}";

        mvc.perform(json(post("/api/payments/razorpay/webhook"), event).header("X-Razorpay-Signature", "forged"))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/payments/razorpay/webhook"), event)
                .header("X-Razorpay-Signature", hmac(event, "fake-webhook-secret"))).andExpect(status().isOk());
        mvc.perform(get("/api/orders/" + id).header("Authorization", buyer))
                .andExpect(jsonPath("$.paymentStatus").value("PAID"));
    }
}
