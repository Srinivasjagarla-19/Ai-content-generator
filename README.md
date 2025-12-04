# AI Content Generator

A modern, responsive web application that allows users to generate different types of content (Social Media Captions, Blog Ideas, etc.) using the Google Gemini API.
<img width="1920" height="1086" alt="image" src="https://github.com/user-attachments/assets/f0fc7e55-74fa-472f-815f-59933dda4316" />

## Features

- **Content Generation**: Generate text for various use cases.
- **Modern UI**: Clean, responsive design with glassmorphism effects.
- **History**: Saves your recent generations locally.
- **Copy & Download**: Easily use the generated content.
- **Real-time Validation**: Character counting and input validation.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Configure Environment**:
    - Create a `.env` file in the root directory.
    - Add your Gemini API key:
      ```
      GEMINI_API_KEY=your_actual_api_key_here
      ```

3.  **Run the Server**:
    ```bash
    npm start
    ```
    Or for development:
    ```bash
    node server.js
    ```

4.  **Open Application**:
    - Visit `http://localhost:3000` in your browser.

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express.js
- **AI**: Google Gemini API (`@google/generative-ai`)

## Deployment

- **Frontend & Backend**: Can be deployed on platforms like Render, Railway, or Vercel (using serverless functions).
