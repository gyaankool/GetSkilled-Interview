# AI Interview Practice Platform 💼

An AI-powered interview practice platform that helps job seekers prepare for interviews using their resume and job descriptions.

<img src="https://github.com/user-attachments/assets/fa92ade1-02ea-4332-b5ed-97056dea01c3" alt="GetSkilled Interview Taker Logo" width="800">

<div style="display: flex; flex-direction: row; gap: 20px; margin: 20px 0;">
  <picture>
    <img src="https://github.com/user-attachments/assets/91adf737-6f62-4f48-ae68-58855bc38ccf" alt="Description 1" width="400" style="max-width: 100%;">
  </picture>
  <picture>
    <img src="https://github.com/user-attachments/assets/91bbe5d5-1eff-4158-80d9-d98c2a53f59b" alt="Description 2" width="400" style="max-width: 100%;">
  </picture>
</div>

## Key Features

- **📄 Resume Analysis:** Upload your resume/CV in PDF format for personalized interview preparation.
- **🎯 Smart Question Generation:** AI generates tailored practice questions based on your resume and target job description.
- **🎙️ AI Voice Interviews:** Practice with natural, conversational AI interviews that adapt to your responses.
- **📊 Performance Analysis:** Get detailed insights and feedback on your interview responses.
- **📈 Progress Tracking:** Monitor your interview practice sessions and improvement over time.
- **🔒 Personal Practice:** All interviews are private to you - perfect for building confidence before real interviews.

## Demo

Watch a demo of the application in action.

## Initial Setup

1. Clone the project.

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

2. Copy the existing environment template file

```bash
cp .env.example .env
```

## API Keys Setup

This application requires API keys from three services. No authentication is needed - the app works in demo mode.

### 1. Supabase (Database) - FREE
1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to **Settings** → **API**
4. Copy your **Project URL** and **anon public key**
5. Add to `.env` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

### 2. Retell AI (Voice) - FREE Credits
1. Go to [retell.ai](https://retell.ai) and sign up
2. Go to **Dashboard** → **API Keys**
3. Create a new API key
4. Add to `.env` file:
   ```
   RETELL_API_KEY=your_retell_key
   ```

### 3. OpenAI (AI) - Pay per use (~$5-20/month)
1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up and add payment method
3. Go to **API Keys** and create a new key
4. Add to `.env` file:
   ```
   OPENAI_API_KEY=your_openai_key
   ```

## Database Setup

After setting up Supabase:

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the SQL code from `supabase_schema.sql`
3. Run the SQL to create the required tables
4. Your database is now ready!

## Getting Started locally

First install the packages:

```bash
yarn
```

Run the development server:

```bash
yarn dev
```

Open [http://localhost:8080](http://localhost:8080) with your browser to see the result.

## Self Hosting

We recommend using [Vercel](https://vercel.com/) to host the app.

## Contributing

If you'd like to contribute to this project, feel free to fork the repository, make your changes, and submit a pull request. Contributions are welcomed and appreciated.

For a detailed guide on contributing, read the [CONTRIBUTING.md](CONTRIBUTING.md) file.

## Show Your Support 🌟

If you find this project helpful, please consider giving it a star on GitHub!

## Built With

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Supabase** - Database
- **Retell AI** - Voice AI
- **OpenAI** - AI question generation

## Contact

If you have any questions or feedback, please feel free to reach out!

## License

The software code is licensed under the MIT License.
