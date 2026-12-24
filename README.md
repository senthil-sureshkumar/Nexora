# Nexora

E-commerce store with a Java (Spring Boot) backend and a Next.js frontend.

## Requirements
Java 27, Maven 3.9+, Node.js 20+. Maven uses `JAVA_HOME`, so point it at a Java 27 JDK.

## Run
Backend, on http://localhost:8080:

    cd backend
    mvn spring-boot:run

Frontend, on http://localhost:3000 (second terminal):

    cd frontend
    npm install
    npm run dev

## Roles
| Role | Can do |
|---|---|
| Customer | Shop, pay, track and cancel their own unpaid orders |
| Staff | Also fulfil all orders and update stock |
| Admin | Also add, edit and hide products, and assign roles |

New accounts are customers. An admin promotes them under Dashboard > People and roles.
Local admin and staff accounts are created on first start; their emails and passwords are in
`backend/src/main/resources/application.properties`. Before deploying, set `NEXORA_ADMIN_EMAIL`,
`NEXORA_ADMIN_PASSWORD`, `NEXORA_STAFF_EMAIL`, `NEXORA_STAFF_PASSWORD` and `NEXORA_JWT_SECRET`.

## Razorpay (online payment)
1. In the Razorpay dashboard, switch to Test Mode and generate API keys.
2. Copy `backend/secrets.properties.example` to `backend/secrets.properties` and fill in the key id and secret.
3. Restart the backend. "Pay online" becomes available at checkout.

Keep automatic payment capture on in the Razorpay dashboard. A webhook is optional and needs a public URL:
point the `order.paid` event at `/api/payments/razorpay/webhook` and set the webhook secret.
Unpaid online orders are cancelled after 30 minutes and their stock is released.
Refunds are made in the Razorpay dashboard; the store marks those orders "Refund due".

## Database
The default is an H2 file in `backend/data/`. For PostgreSQL:

    docker compose up -d
    cd backend
    mvn spring-boot:run "-Dspring-boot.run.profiles=postgres"

## Tests
    cd backend
    mvn test

## Not done yet
- Automatic refunds
- Database migrations (the schema is updated by Hibernate)
- Product image upload (admins paste an image URL)
- Login rate limiting
