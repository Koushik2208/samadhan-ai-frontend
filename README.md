# Samadhan AI Admin Dashboard

A fresh React admin dashboard to manage citizen complaints. Built with React, Vite, TypeScript, and Tailwind CSS v4.

## Setup Instructions

### Installation
```bash
npm install
```

### Run Locally
```bash
npm run dev
```

### Build Production Bundle
```bash
npm run build
```

---

## Environment Variables
Copy `.env.example` to `.env` and fill in values:
```env
# URL of the backend API
VITE_API_BASE_URL=https://samadhan.kreatenvibe.com

# Optional prefilled API key (fallback for local development)
VITE_API_KEY=
```

---

## Backend API Contract
The backend Express service must implement the following endpoints. 

All endpoints require authentication via the `x-api-key` header matching the admin key:
`x-api-key: <ADMIN_API_KEY>`

### 1. Get Complaints List
* **Endpoint:** `GET /api/admin/complaints`
* **Query Parameters:**
  * `status` (optional) - Filter by complaint status (e.g. `open`, `assigned`, `in_progress`, etc.)
  * `category` (optional) - Filter by category (e.g. `Water Supply`, `Roads & Potholes`, etc.)
  * `q` (optional) - Free-text search matching Reference ID, description, location, or phone.
* **Response format:** `Complaint[]`
  ```json
  [
    {
      "referenceId": "REF-1002",
      "phone": "+919876543210",
      "category": "Water Supply",
      "location": "Sector 4, Block B",
      "description": "No water for 3 days.",
      "duration": "3 days",
      "priority": "high",
      "status": "open",
      "createdAt": "2026-06-19T14:02:54.000Z",
      "updatedAt": "2026-06-19T14:02:54.000Z"
    }
  ]
  ```

### 2. Get Complaint Details
* **Endpoint:** `GET /api/admin/complaints/:referenceId`
* **Response format:** `{ complaint: Complaint, messages: Message[], events: ComplaintEvent[] }`
  ```json
  {
    "complaint": {
      "referenceId": "REF-1002",
      "phone": "+919876543210",
      "category": "Water Supply",
      "location": "Sector 4, Block B",
      "description": "No water for 3 days.",
      "duration": "3 days",
      "priority": "high",
      "status": "open",
      "createdAt": "2026-06-19T14:02:54.000Z",
      "updatedAt": "2026-06-19T14:02:54.000Z"
    },
    "messages": [
      {
        "direction": "in",
        "body": "No water supply for 3 days.",
        "createdAt": "2026-06-19T14:02:54.000Z"
      },
      {
        "direction": "out",
        "body": "Your complaint has been registered with ID REF-1002.",
        "createdAt": "2026-06-19T14:07:54.000Z"
      }
    ],
    "events": [
      {
        "type": "status_change",
        "fromStatus": null,
        "toStatus": "open",
        "note": "Complaint registered by system",
        "createdAt": "2026-06-19T14:02:54.000Z"
      }
    ]
  }
  ```

### 3. Update Complaint Status
* **Endpoint:** `PATCH /api/admin/complaints/:referenceId`
* **Request Body:**
  ```json
  {
    "status": "assigned",
    "note": "Assigned to Water Works Dept." 
  }
  ```
* **Response format:** Updated detail response `{ complaint: Complaint, messages: Message[], events: ComplaintEvent[] }`

---

## Deployment Note (Vercel)
When deploying this dashboard to Vercel:
1. Configure `VITE_API_BASE_URL` in the Vercel project environment variables setting.
2. **CORS Requirement:** The Express backend (Render) MUST whitelist the Vercel deployment URL (e.g. `https://samadhan-ai-admin.vercel.app`) in its CORS settings via `FRONTEND_ORIGIN`. If not configured, requests will be blocked or reject with a `401 Unauthorized` / `CORS` header error.
