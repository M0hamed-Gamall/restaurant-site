# Deploying restaurant-site to AWS Lightsail

This deployment runs the existing `web` and `api` Docker containers in one
Amazon Lightsail container service. Only `web` is the public endpoint. The API
stays private inside the deployment and the web container reaches it at
`http://localhost:4000`. PostgreSQL remains on Neon.

Render is not changed by this workflow. Keep it running until the Lightsail
deployment has been tested.

## One-time AWS setup

1. In Amazon Lightsail, create a container service named `restaurant`.
2. Choose the **Micro** power (1 GB RAM) and scale **1**. Frankfurt
   (`eu-central-1`) is the workflow default; use another region only if it is
   closer to the Neon database.
3. Wait until Lightsail shows the service URL.
4. Give GitHub permission to deploy. The preferred option is an IAM role
   trusted by GitHub OIDC, with only the Lightsail permissions needed to read
   the service, push/register images, and create deployments. Store its ARN as
   the repository variable `AWS_ROLE_ARN`.
5. If OIDC is not configured yet, create a dedicated IAM user for deployment
   and store `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` as repository
   secrets. Do not use the AWS root account.
6. Store the existing Neon connection string as the repository secret
   `DATABASE_URL`. Do not commit it.

The Lightsail service is billed from creation until it is deleted, including
while it is disabled or has no active deployment.

## Deploy

The workflow is included as `docs/deploy-aws-lightsail.yml` because the
GitHub integration used to prepare this branch does not have permission to
create files under `.github/workflows`. Before deploying, move it to
`.github/workflows/deploy-aws-lightsail.yml` in GitHub or in a local clone.

1. Move the workflow to `.github/workflows/deploy-aws-lightsail.yml`, then
   merge the pull request.
2. Open **Actions → Deploy to AWS Lightsail → Run workflow**.
3. Keep `eu-central-1` and `restaurant`, or enter the region and service name
   created above.
4. Wait for the workflow to verify the public URL.
5. Test the menu, customer sign-in, placing an order, and staff sign-in at
   `/staff/menu` before changing or stopping Render.

The workflow is manual-only for the first migration. After a successful
deployment, it can be changed to run automatically on pushes to `main`.

## Runtime configuration

The workflow sets these values automatically:

- `web`: `NODE_ENV=production`, `API_URL=http://localhost:4000`
- `api`: `NODE_ENV=production`, `PORT=4000`, `DATABASE_URL` from GitHub
  Secrets, and `CORS_ORIGINS` set to the Lightsail public URL

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are intentionally not set because the
admin account already exists in the production database.
