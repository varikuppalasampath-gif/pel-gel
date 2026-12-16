# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/7ce672ee-fe29-4ab1-8af1-c42515aba260

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/7ce672ee-fe29-4ab1-8af1-c42515aba260) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/7ce672ee-fe29-4ab1-8af1-c42515aba260) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Local development with the API

The local API and MySQL setup are documented in the sibling `pel-gel-backend` project. To use the local backend, create or update `.env.local`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:5000/api/v1
```

Then start the frontend with `npm run dev`. Without this override, the frontend uses its configured hosted API.

## Spreadsheet downloads

CSV files are plain text and cannot store colors or other cell formatting. Reports, Payroll, and Bulk Upload templates provide styled Excel (`.xlsx`) downloads with colored headers; CSV downloads remain available as unformatted alternatives. Bulk Upload accepts `.xlsx` and `.csv` files.
