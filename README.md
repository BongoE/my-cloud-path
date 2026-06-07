# My Cloud Path — AI Career Transition Advisor

Built by **Mentorship Matters Africa** | Founded by **Endah Bongo-Awah**

An AI-powered tool that generates personalized tech career pathways for people transitioning into cloud technology — without a CS degree.

## Quick Start

```bash
npm install
cp .env.example .env
# Edit .env with your API Gateway URL
npm run dev
```

## Deployment

See the full AWS deployment guide (my-cloud-path-aws-deployment-guide.md) for step-by-step console instructions.

## Architecture

S3/Amplify (Frontend) → API Gateway → Lambda → Amazon Bedrock (Claude) + DynamoDB (Lead Storage)

## Break the Pattern

See it. Own it. Break it. Become it.
