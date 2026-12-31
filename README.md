# 🚀 DevTrack

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=25&duration=3000&pause=1000&color=38BDF8&center=true&vCenter=true&width=650&lines=Build.+Deploy.+Monitor.+Repeat.;MERN+%7C+Docker+%7C+AWS+%7C+Terraform" alt="DevTrack banner">
</p>

<p align="center">
  <strong>MERN DevOps dashboard for project management, deployment visibility and infrastructure monitoring.</strong>
</p>

<p align="center">
  <a href="http://devtrack-alb-625737688.us-east-1.elb.amazonaws.com">🌐 Live Application</a> •
  <a href="https://github.com/talha-zahoor-isra/devtrack">💻 GitHub Repository</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white">
  <img src="https://img.shields.io/badge/AWS-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white">
  <img src="https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white">
</p>

> **Demo data notice:** Monitoring figures and seeded records are demonstration data. They do not represent real-time production infrastructure metrics.

---

## 📊 Project Overview

DevTrack is a full-stack MERN dashboard built to explore practical DevOps and cloud engineering workflows.

It combines application development, Docker containerization, Infrastructure as Code, and AWS deployment.

### Features

- Project and deployment dashboard.
- Infrastructure monitoring interface.
- User authentication.
- REST API with Node.js and Express.
- MongoDB database integration.
- Dockerized frontend and backend.
- AWS ECS container deployment.
- Amazon ECR image storage.
- Terraform-managed AWS infrastructure.
- Application Load Balancer routing.

## 🖥️ Application Preview

Add your application GIF at `docs/assets/devtrack-dashboard.gif` to display it here.


## 🏗️ Architecture

```mermaid
flowchart TD
    U[User / Browser] --> ALB[Application Load Balancer]
    ALB --> FE[Frontend ECS Service]
    ALB -->|/api/*| BE[Backend ECS Service]
    BE --> DB[(MongoDB Atlas)]
    BE --> SM[AWS Secrets Manager]
    BE --> CW[CloudWatch]
    ECR[Amazon ECR] -.-> FE
    ECR -.-> BE
```

## 🛠️ Technology Stack

- React
- Vite
- Express.js
- Mongoose
- Tailwind CSS
- Docker
- Docker Compose
- Terraform

## 📂 Repository Structure

```text
devtrack/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── src/
│   └── vite.config.js
├── server/
│   ├── app.js
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── package-lock.json
│   ├── package.json
│   ├── routes/
│   ├── seed/
│   ├── server.js
│   └── tests/
├── docker/
│   ├── backend/
│   └── frontend/
├── infrastructure/
│   ├── environments/
│   ├── modules/
│   └── README.md
├── scripts/
│   └── generate_readme.py
├── .gitignore
└── README.md
```

## 💻 Run Locally

### Requirements

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas URI.
- npm

### Installation

```bash
npm install
```

Create your environment file:

```powershell
Copy-Item server/.env.example server/.env
```

Set `JWT_SECRET` and `DEMO_PASSWORD` in `server/.env`.

Seed demonstration records:

```bash
npm run seed
```

Start the application:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Sign in using:

```text
Email: demo@devtrack.local
Password: Value configured in DEMO_PASSWORD
```

Run project checks:

```bash
npm test
npm run build
```

## 🐳 Docker

Build the backend:

```powershell
docker build -f docker/backend/Dockerfile -t devtrack-backend:local .
```

Build the frontend:

```powershell
docker build -f docker/frontend/Dockerfile -t devtrack-frontend:local .
```

## ☁️ AWS Infrastructure

Production infrastructure is managed using modular Terraform configuration.

### AWS Services

- Amazon VPC and networking.
- Amazon ECS.
- Amazon ECR.
- Application Load Balancer.
- IAM roles and policies.
- AWS Secrets Manager.
- Amazon CloudWatch.

### Terraform Modules

- `alb`
- `ecr`
- `ecs`
- `frontend`
- `iam`
- `monitoring`
- `networking`
- `secrets`

### Deploy Infrastructure

```powershell
cd infrastructure/environments/production

terraform init
terraform fmt -recursive
terraform validate
terraform plan
terraform apply
```

Create your local `terraform.tfvars` using `terraform.tfvars.example`.

**Never commit credentials, secrets, Terraform state, or production variable files.**

## 🔄 Deployment Workflow

```mermaid
flowchart TD
    A[Developer] --> B[GitHub]
    B --> C[Build Docker Images]
    C --> D[Amazon ECR]
    D --> E[Amazon ECS]
    E --> F[Live Application]
```

## 🔧 Extending DevTrack

- **ECS:** Write records to `Deployment` with `source: 'ecs'`.
- **CloudWatch:** Write records to `InfrastructureMetric` with `source: 'cloudwatch'`, then remove the simulated labels.

These integrations should be connected to real AWS data before treating dashboard metrics as production monitoring.

## 🚧 Not Yet Included

- Environment selector in the top bar.
- Notification and appearance preferences.
- Account deletion.
- Deployment status updates.
- Deployment timeline.
- Frontend component tests.
- Database integration tests.

## 🚀 Live Deployment

**Application:** [http://devtrack-alb-625737688.us-east-1.elb.amazonaws.com](http://devtrack-alb-625737688.us-east-1.elb.amazonaws.com)

**Region:** AWS US East (N. Virginia)

**Platform:** Amazon ECS

**Container Registry:** Amazon ECR

## 👨‍💻 Author

**Muhammad Talha Zahoor**

DevOps & Cloud Engineering

- [GitHub](https://github.com/talha-zahoor-isra)
- [LinkedIn](https://www.linkedin.com/in/muhammad-talha-zahoor/)
- [Portfolio](https://talhaops.host)

---

<p align="center">
  ⭐ Built to learn, automate, deploy, and improve.
</p>
