# MELDA (Inclusive and Accessible Teaching Assistant)

MELDA is an AI-powered teaching assistant designed to help educators automatically evaluate and improve the inclusivity and accessibility of their learning materials. 

**Current Status:** Problem Validation Phase. The project has not fully started yet as we are actively validating user needs, conducting user interviews, and testing early-stage concepts.

This repository contains a basic frontend and backend scaffold for demonstrating the concept, collecting feedback, and validating problem-solution fit.

## Repository Structure

- `/frontend`: A premium, modern web landing page that showcases MELDA's value proposition, features an interactive simulation of the teaching assistant, and includes a waitlist sign-up form.
- `/backend`: A simple Node.js and Express API server that processes waitlist sign-ups and simulates accessibility analysis.

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Running the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:3000`.

### Running the Frontend

To run the frontend, you can either:
1. Open the [frontend/index.html](file:///C:/Users/davei/MELDA/frontend/index.html) file directly in your browser.
2. Serve it using a local development server (such as Live Server in VS Code, or by running `npx serve frontend` from the root directory).

The frontend is configured to communicate with the backend on `http://localhost:3000` to submit waitlist registrations and perform sample analyses.
