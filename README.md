# Demographic Intelligence Query Engine

## Overview

This API powers demographic intelligence for **Insighta Labs**. It enriches person names using three external APIs (Genderize, Agify, Nationalize), stores enriched profiles in PostgreSQL, and provides advanced querying capabilities:

- Filtering (exact and range)
- Sorting (by age, creation date, gender probability)
- Pagination
- **Natural language search** – converts plain English into structured filters using rule‑based parsing (no AI/LLM)

Built with **Express**, **TypeORM**, **PostgreSQL**, and **TypeScript**.

## Tech Stack

| Component       | Technology                    |
| --------------- | ----------------------------- |
| Runtime         | Node.js (v18+)                |
| Language        | TypeScript                    |
| Framework       | Express.js                    |
| ORM             | TypeORM                       |
| Database        | PostgreSQL                    |
| HTTP Client     | Axios                         |
| UUID Generation | `uuidv7` (timestamp‑sortable) |

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- PostgreSQL (local or remote)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/Kemi1505/name-api.git
   cd name--api
   ```
