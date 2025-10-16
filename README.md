# 🧩 Fragments Microservice (Assignment 1)

A cloud-based microservice for managing **text and image fragments** for a fictional Canadian manufacturing company.  
This system allows authenticated users to **create, retrieve, update, and delete (CRUD)** small text or image data fragments over an HTTP REST API.

This project implements **Assignment 1** for BTI525 – *Web Programming for the Cloud* at Seneca Polytechnic.  
It covers version 1 (`/v1/*`) of the API and supports **plain text fragments** (`text/plain`) as required.

---

## 🚀 Features
- HTTP REST API built with **Express + Node.js (ESM)**
- Authentication via **Passport Basic** (Cognito optional for EC2)
- Structured logging with **Pino**
- Environment configuration using **dotenv**
- In-Memory data storage backend (swappable for AWS later)
- Unit + Integration tests with **Jest (ESM) + Supertest**
- GitHub Actions CI for linting & tests
- 85 %+ test coverage
- Deployable to **AWS EC2**

---

## 🏗️ Tech Stack
| Category | Technology |
|-----------|-------------|
| Runtime | Node.js 20+ (ES Modules) |
| Framework | Express 5 |
| Auth | Passport.js (HTTP Basic / Bearer Cognito) |
| Logging | Pino + pino-http |
| Testing | Jest + Supertest |
| Linting | ESLint |
| Storage | In-Memory DB (Map-based) |
| Deployment | AWS EC2 (manual) |

---

## ⚙️ Environment Setup

### Prerequisites
- Node.js ≥ 20 (LTS 22 recommended)
- npm ≥ 10
- Git

### Installation
```bash
git clone <your-repo-url> fragments-service
cd fragments-service
npm ci

### Environment Variables

Create a `.env` file in the project root.
Use `.env.example` as a template.

```env
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
# Optional: API base URL (used for Location headers)
# On EC2: http://<your-ec2-public-dns>:8080
API_URL=
```

> **Note:** Do **not** commit real `.env` files. Only `.env.example` should be in git.

---

## 🧩 API Overview (A1 Scope)

| Method     | Endpoint                 | Description               |
| :--------- | :----------------------- | :------------------------ |
| **GET**    | `/` or `/v1/`            | Health check (no auth)    |
| **POST**   | `/v1/fragments`          | Create text fragment      |
| **GET**    | `/v1/fragments`          | List fragment IDs         |
| **GET**    | `/v1/fragments?expand=1` | List full metadata        |
| **GET**    | `/v1/fragments/:id`      | Retrieve raw data         |
| **GET**    | `/v1/fragments/:id/info` | Retrieve metadata         |
| **PUT**    | `/v1/fragments/:id`      | Replace existing fragment |
| **DELETE** | `/v1/fragments/:id`      | Delete fragment           |

### Example

```bash
curl -i -u user@example.com:pass \
  -H "Content-Type: text/plain" \
  --data "Hello Fragments!" \
  http://localhost:3000/v1/fragments
```

Response:

```json
{
  "status": "ok",
  "fragment": {
    "id": "30a84843-0cd4-4975-95ba-b96112aea189",
    "ownerId": "11d4c22e42c8f61feaba154683dea407b101cfd90987dda9e342843263ca420a",
    "created": "2025-10-10T02:14:21.403Z",
    "updated": "2025-10-10T02:14:21.403Z",
    "type": "text/plain",
    "size": 17
  }
}
```

---

## 🧪 Testing & Coverage

Run the full test suite (ESM mode):

```bash
npm test
```

Generate coverage (Windows-compatible via cross-env):

```bash
npm run coverage
```

Expected:
All suites pass with ≥ 85 % coverage across files.


---

## 🧰 Development Scripts

| Command            | Description             |
| ------------------ | ----------------------- |
| `npm run dev`      | Start local server      |
| `npm run lint`     | Run ESLint              |
| `npm test`         | Run Jest tests          |
| `npm run coverage` | Run tests with coverage |

---

## 🔒 Authentication

* **Development / Tests:** Basic Auth
  `curl -u email:password ...`
* **Production (EC2):** AWS Cognito Bearer Token (optional for A1)

Each user’s fragments are isolated by a **SHA-256 hash** of their email (`ownerId`).

---

## 🧾 Logging

* **Pino** for structured JSON logs
* **pino-http** attaches `req.log` to every request
* Levels used: `info`, `debug`, `warn`, `error`

Logs include request method, route, status, and message context.

---

## ☁️ Deployment (AWS EC2 Manual)

1. **Security Group:** open port 8080 (TCP).
2. **SSH into instance:**

   ```bash
   ssh -i <key.pem> ec2-user@<ec2-public-dns>
   ```
3. **Install Node & Git:**

   ```bash
   sudo apt update && sudo apt install -y nodejs npm git
   ```
4. **Clone repo & install:**

   ```bash
   git clone <your-repo-url> fragments-service
   cd fragments-service
   npm ci
   echo "PORT=8080" > .env
   echo "NODE_ENV=production" >> .env
   echo "API_URL=http://<ec2-public-dns>:8080" >> .env
   node src/server.js
   ```
5. **Verify Health:**

   ```bash
   curl http://<ec2-public-dns>:8080/
   ```

Expected JSON:

```json
{"status":"ok","author":"Minhaz Abedin <mabedin1@myseneca.ca>","githubUrl":"https://github.com/minhazabedin53/fragments-service","version":"1.0.0"}
```

---

## 🧩 GitHub Actions CI

The repository includes `.github/workflows/ci.yml` which:

1. Runs ESLint
2. Runs Jest tests (ESM) with coverage
3. Uploads coverage artifacts

---

## 📊 Technical Report Checklist (A1)
* ✅ Intro paragraph describing system
* ✅ Links to both private GitHub repos (backend + frontend)
* ✅ Link to successful CI workflow run
* ✅ Screenshot of EC2 health JSON (with public URL)
* ✅ Screenshot of Cognito Hosted UI login
* ✅ Screenshot of creating a text fragment from fragments-ui (DevTools → Network tab showing Location + JSON)
* ✅ Screenshot of Jest coverage summary (≥ 85 %)
* ✅ Concluding paragraph (bugs / next steps / future work)

---

## 🧠 Future Enhancements (for A2+)

* Support Markdown → HTML conversion
* Support JSON, CSV, and image types
* Persistent AWS S3 / DynamoDB backend
* Complete Cognito Bearer flow for auth
* CI/CD deployment pipeline

---

## 👤 Author

**Minhaz Abedin**
`mabedin1@myseneca.ca`
GitHub: [minhazabedin53](https://github.com/minhazabedin53)

---

> *Fragments Microservice – BTI525 Web Programming for the Cloud (Assignment 1, Fall 2025)*
