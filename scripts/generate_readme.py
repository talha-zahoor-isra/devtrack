
from pathlib import Path
import json

# --------------------------------------------------
# Configuration
# --------------------------------------------------

ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"

PROJECT_NAME = "DevTrack"
LIVE_URL = "http://devtrack-alb-625737688.us-east-1.elb.amazonaws.com"
GITHUB_URL = "https://github.com/talha-zahoor-isra/devtrack"
GITHUB_USER = "talha-zahoor-isra"


# --------------------------------------------------
# File Helpers
# --------------------------------------------------

def read_json(path):
    """Read a JSON file safely."""
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def get_package_info(path):
    """Read package.json information."""
    data = read_json(path)

    return {
        "dependencies": data.get("dependencies", {}),
        "devDependencies": data.get("devDependencies", {}),
    }


# --------------------------------------------------
# Detect Technology Stack
# --------------------------------------------------

def detect_stack():
    """Detect technologies from project dependencies and folders."""

    packages = [
        get_package_info(ROOT / "client" / "package.json"),
        get_package_info(ROOT / "server" / "package.json"),
    ]

    dependencies = {}

    for package in packages:
        dependencies.update(package["dependencies"])
        dependencies.update(package["devDependencies"])

    known_technologies = {
        "react": "React",
        "vite": "Vite",
        "express": "Express.js",
        "mongoose": "Mongoose",
        "mongodb": "MongoDB",
        "typescript": "TypeScript",
        "tailwindcss": "Tailwind CSS",
    }

    stack = []

    for dependency, technology in known_technologies.items():
        if dependency in dependencies:
            stack.append(technology)

    if (ROOT / "docker").exists():
        stack.extend(["Docker", "Docker Compose"])

    if (ROOT / "infrastructure").exists():
        stack.append("Terraform")

    if (ROOT / ".github" / "workflows").exists():
        stack.append("GitHub Actions")

    return list(dict.fromkeys(stack))


# --------------------------------------------------
# Detect Terraform Modules
# --------------------------------------------------

def get_terraform_modules():
    """Find available Terraform modules."""

    modules_dir = ROOT / "infrastructure" / "modules"

    if not modules_dir.exists():
        return []

    return sorted(
        folder.name
        for folder in modules_dir.iterdir()
        if folder.is_dir()
    )


# --------------------------------------------------
# Generate Repository Structure
# --------------------------------------------------

def get_project_structure():
    """Generate a simple project directory tree."""

    excluded = {
        "node_modules",
        ".git",
        ".terraform",
        "dist",
        "__pycache__",
    }

    lines = ["devtrack/"]

    folders = [
        "client",
        "server",
        "docker",
        "infrastructure",
        "scripts",
        ".github",
        "docs",
    ]

    for folder_name in folders:

        folder = ROOT / folder_name

        if not folder.exists():
            continue

        lines.append(f"├── {folder_name}/")

        children = sorted(
            item for item in folder.iterdir()
            if item.name not in excluded
            and not item.name.startswith(".")
        )

        for index, item in enumerate(children):

            connector = (
                "└── "
                if index == len(children) - 1
                else "├── "
            )

            suffix = "/" if item.is_dir() else ""

            lines.append(
                f"│   {connector}{item.name}{suffix}"
            )

    lines.extend([
        "├── .gitignore",
        "└── README.md",
    ])

    return "\n".join(lines)


# --------------------------------------------------
# Application Preview
# --------------------------------------------------

def get_preview_section():

    preview = ROOT / "docs" / "assets" / "devtrack-dashboard.gif"

    if preview.exists():

        return (
            "## 🖥️ Application Preview\n\n"
            "![DevTrack Dashboard]"
            "(docs/assets/devtrack-dashboard.gif)\n"
        )

    return (
        "## 🖥️ Application Preview\n\n"
        "Add your application GIF at "
        "`docs/assets/devtrack-dashboard.gif` "
        "to display it here.\n"
    )


# --------------------------------------------------
# Generate README
# --------------------------------------------------

def generate_readme():

    stack = detect_stack()
    modules = get_terraform_modules()
    structure = get_project_structure()

    stack_text = (
        "\n".join(f"- {item}" for item in stack)
        if stack else "- No technologies detected."
    )

    module_text = (
        "\n".join(f"- `{module}`" for module in modules)
        if modules
        else "- No Terraform modules detected."
    )

    content = f"""# 🚀 {PROJECT_NAME}

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=25&duration=3000&pause=1000&color=38BDF8&center=true&vCenter=true&width=650&lines=Build.+Deploy.+Monitor.+Repeat.;MERN+%7C+Docker+%7C+AWS+%7C+Terraform" alt="DevTrack banner">
</p>

<p align="center">
  <strong>MERN DevOps dashboard for project management, deployment visibility and infrastructure monitoring.</strong>
</p>

<p align="center">
  <a href="{LIVE_URL}">🌐 Live Application</a> •
  <a href="{GITHUB_URL}">💻 GitHub Repository</a>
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

{get_preview_section()}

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

{stack_text}

## 📂 Repository Structure

```text
{structure}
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

{module_text}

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

**Application:** [{LIVE_URL}]({LIVE_URL})

**Region:** AWS US East (N. Virginia)

**Platform:** Amazon ECS

**Container Registry:** Amazon ECR

## 👨‍💻 Author

**Muhammad Talha Zahoor**

DevOps & Cloud Engineering

- [GitHub](https://github.com/{GITHUB_USER})
- [LinkedIn](https://www.linkedin.com/in/muhammad-talha-zahoor/)
- [Portfolio](https://talhaops.host)

---

<p align="center">
  ⭐ Built to learn, automate, deploy, and improve.
</p>
"""

    README.write_text(content, encoding="utf-8")

    print("README successfully generated!")
    print(f"Location: {README}")


# --------------------------------------------------
# Execute Script
# --------------------------------------------------

if __name__ == "__main__":
    generate_readme()
