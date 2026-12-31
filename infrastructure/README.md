# DevTrack Terraform infrastructure

This directory provisions a learning/portfolio deployment of DevTrack in AWS.

## Architecture

- S3 private bucket + CloudFront OAC for the React/Vite frontend.
- CloudFront `/api/*` and `/health` behaviors route to an internet-facing ALB.
- ALB forwards traffic to an ECS Fargate backend service.
- ECR stores backend images.
- Secrets Manager stores the MongoDB URI and JWT secret.
- CloudWatch stores application logs and an ECS CPU alarm.
- GitHub Actions assumes an IAM role using OIDC.

There is no Route 53 hosted zone or custom domain. CloudFront provides an HTTPS
`*.cloudfront.net` URL.

## Important prerequisites

1. AWS CLI credentials are configured and `aws sts get-caller-identity` works.
2. The backend Docker image exists in ECR with the configured initial tag before
   the first ECS service is created. The first deployment therefore needs a
   bootstrap image push; see `DEPLOYMENT-GUIDE.md`.
3. The backend listens on `container_port` and implements `health_check_path`.
4. The app's frontend API base URL is compatible with a same-origin `/api` path.
   Verify the existing Axios/base URL code before setting `VITE_API_URL=/api`.
5. Add a JSON secret value in Secrets Manager with keys `MONGODB_URI` and
   `JWT_SECRET` before ECS starts healthy tasks. Terraform creates the secret
   container but intentionally does not write secret values into state.

## Initialize and validate

From `infrastructure/environments/production`:

```powershell
terraform init
terraform fmt -recursive
terraform validate
terraform plan
```

Do not run `terraform apply` until reviewing the plan, estimated AWS costs,
network access and application configuration.

## Terraform state

The initial configuration uses local state. Keep `terraform.tfstate` private,
never commit it, and back it up securely. It can contain infrastructure
metadata and sensitive values. Migrate to an encrypted remote backend before
team collaboration.

## Cost and security notes

- Fargate, ALB, CloudFront requests, ECR storage, CloudWatch and Secrets Manager
  can incur charges. This is not guaranteed to be Free Tier eligible.
- No NAT Gateway is created. Fargate tasks receive public IPs, but their
  security group accepts inbound app traffic only from the ALB security group.
- The ALB security group allows HTTP only from the AWS-managed CloudFront
  origin-facing prefix list.
- With no NAT Gateway or fixed egress IP, MongoDB Atlas IP allowlisting is a
  design constraint. Do not use `0.0.0.0/0` as a permanent production rule.
  For a stable restricted Atlas allowlist, add a NAT Gateway with an Elastic IP
  (extra cost) or use an appropriate private connectivity option.
- CloudFront uses its default TLS certificate and generated domain; no ACM
  certificate or Route 53 domain is required.
- Review IAM permissions and GitHub OIDC trust before applying.

## Cleanup

After reviewing the impact, run `terraform destroy` only when you intentionally
want to remove the stack. Empty the S3 bucket first if it contains uploaded
frontend files. Keep required backups and database data separately.
