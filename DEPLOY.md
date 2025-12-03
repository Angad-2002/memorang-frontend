# Frontend Deployment to Vercel

## Quick Start

1. **Push code to GitHub**

2. **Connect to Vercel**:
   - Go to https://vercel.com/dashboard
   - Click "Add New..." → "Project"
   - Import your GitHub repository

3. **Configure Project**:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js (auto-detected)

4. **Set Environment Variables**:
   - `NEXT_PUBLIC_CHATKIT_API_URL`: Your backend URL + `/chatkit`
     - Example: `https://chatkit-backend.onrender.com/chatkit`
   - `NEXT_PUBLIC_CHATKIT_API_DOMAIN_KEY`: Your OpenAI domain key
     - Register at: https://platform.openai.com/settings/organization/security/domain-allowlist

5. **Deploy**: Click "Deploy"

## Environment Variables

### Required

- `NEXT_PUBLIC_CHATKIT_API_URL`: Full backend API endpoint
  - Format: `https://your-backend.onrender.com/chatkit`
  
- `NEXT_PUBLIC_CHATKIT_API_DOMAIN_KEY`: OpenAI domain key
  - Register your Vercel domain in OpenAI dashboard
  - Use the provided domain key

## Domain Registration

1. Deploy to Vercel first to get your domain
2. Go to OpenAI Domain Allowlist: https://platform.openai.com/settings/organization/security/domain-allowlist
3. Add your Vercel domain (e.g., `your-app.vercel.app`)
4. Copy the domain key
5. Add it as `NEXT_PUBLIC_CHATKIT_API_DOMAIN_KEY` in Vercel
6. Redeploy if needed

## Custom Domains

- Add custom domains in Vercel project settings
- Update domain key in OpenAI if using custom domain
- Update `NEXT_PUBLIC_CHATKIT_API_DOMAIN_KEY` accordingly

## Troubleshooting

- **Cannot connect to backend**: Verify `NEXT_PUBLIC_CHATKIT_API_URL` is correct
- **Domain key errors**: Ensure domain is registered in OpenAI dashboard
- **Build errors**: Check that all dependencies are in `package.json`

