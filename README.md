\# My AI Workspace — Full-Stack AI \& Data Analytics Platform



A full-stack AI productivity and data analytics web application built with \*\*React (TypeScript)\*\*, \*\*Python FastAPI\*\*, and \*\*Google Gemini AI\*\*.



\## Key Features

\- \*\*Automated Data Analytics \& AI Insights:\*\* Upload any `.csv` dataset to generate summary statistics (Mean, Min, Max, Missing Values), visual bar distributions, and actionable Data Science recommendations powered by Gemini AI.

\- \*\*PDF Intelligence:\*\* Extracts text and page counts from uploaded PDF documents and generates structured AI summaries.

\- \*\*AI Assistant:\*\* Real-time conversational assistant for technical queries and problem-solving.

\- \*\*Code Assistant:\*\* Analyzes, explains, and debugs Python, C++, and SQL code snippets.

\- \*\*Study \& Project Manager:\*\* Interactive task tracker to manage project milestones.



\## Tech Stack

\- \*\*Frontend:\*\* React, TypeScript, Vite

\- \*\*Backend:\*\* Python, FastAPI, Uvicorn, PyPDF

\- \*\*AI Integration:\*\* Google GenAI SDK (`gemini-3.5-flash-lite`)



\## Local Setup

1\. \*\*Backend:\*\*

&#x20;  ```bash

&#x20;  cd backend

&#x20;  python -m venv venv

&#x20;  venv\\Scripts\\activate

&#x20;  pip install fastapi uvicorn python-multipart pypdf google-genai

