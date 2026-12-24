package com.nexora;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ShopFlowTest {
    @Autowired MockMvc mvc;

    private static final String ADDRESS = """
            {"fullName":"Test Buyer","street":"1 Test Road","city":"Chennai","postalCode":"600001","phone":"9000000000"}""";

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder b, String body) {
        return b.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private String token(String url, String body) throws Exception {
        var res = mvc.perform(json(post(url), body)).andExpect(status().is2xxSuccessful()).andReturn();
        return "Bearer " + JsonPath.<String>read(res.getResponse().getContentAsString(), "$.token");
    }

    private int stockOf(String slug) throws Exception {
        var res = mvc.perform(get("/api/products/" + slug)).andReturn();
        return JsonPath.read(res.getResponse().getContentAsString(), "$.stock");
    }

    private int idOf(String slug) throws Exception {
        var res = mvc.perform(get("/api/products/" + slug)).andReturn();
        return JsonPath.read(res.getResponse().getContentAsString(), "$.id");
    }

    private static String order(int productId, int qty) {
        return "{\"items\":[{\"productId\":" + productId + ",\"quantity\":" + qty + "}],\"address\":" + ADDRESS + "}";
    }

    @Test
    void customerOrdersAndAdminCancels() throws Exception {
        String buyer = token("/api/auth/register",
                "{\"name\":\"Buyer\",\"email\":\"buyer@example.test\",\"password\":\"test-pass-123\"}");
        String other = token("/api/auth/register",
                "{\"name\":\"Other\",\"email\":\"other@example.test\",\"password\":\"test-pass-123\"}");
        String admin = token("/api/auth/login", "{\"email\":\"admin@nexora.local\",\"password\":\"admin12345\"}");

        int id = idOf("smart-watch");
        int before = stockOf("smart-watch");

        var res = mvc.perform(json(post("/api/orders"), order(id, 2)).header("Authorization", buyer))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(9998.0))
                .andReturn();
        int orderId = JsonPath.read(res.getResponse().getContentAsString(), "$.id");
        org.junit.jupiter.api.Assertions.assertEquals(before - 2, stockOf("smart-watch"));

        mvc.perform(get("/api/orders/" + orderId).header("Authorization", other)).andExpect(status().isNotFound());
        mvc.perform(get("/api/admin/orders").header("Authorization", buyer)).andExpect(status().isForbidden());

        String cancel = "{\"status\":\"CANCELLED\"}";
        mvc.perform(json(patch("/api/admin/orders/" + orderId + "/status"), cancel).header("Authorization", admin))
                .andExpect(status().isOk());
        mvc.perform(json(patch("/api/admin/orders/" + orderId + "/status"), cancel).header("Authorization", admin))
                .andExpect(status().isConflict());
        org.junit.jupiter.api.Assertions.assertEquals(before, stockOf("smart-watch"));
    }

    @Test
    void orderBeyondStockIsRejectedAsAWhole() throws Exception {
        String buyer = token("/api/auth/register",
                "{\"name\":\"Stock\",\"email\":\"stock@example.test\",\"password\":\"test-pass-123\"}");
        int shirt = idOf("cotton-t-shirt");
        int lamp = idOf("desk-lamp");
        int before = stockOf("cotton-t-shirt");
        String body = "{\"items\":[{\"productId\":" + shirt + ",\"quantity\":1},{\"productId\":" + lamp
                + ",\"quantity\":1}],\"address\":" + ADDRESS + "}";

        mvc.perform(json(post("/api/orders"), body).header("Authorization", buyer)).andExpect(status().isConflict());
        org.junit.jupiter.api.Assertions.assertEquals(before, stockOf("cotton-t-shirt"));
    }

    @Test
    void anonymousCanBrowseButNotOrder() throws Exception {
        mvc.perform(get("/api/products?q=watch")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1));
        mvc.perform(json(post("/api/orders"), order(1, 1))).andExpect(status().isUnauthorized());
    }
}
