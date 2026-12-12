# THE INVOICE THAT ALMOST GOT PAID
## Master Project Implementation Plan

## 1. Project Objective

Build a small web-based Invoice Review Tool for a city council accounts team.

The accounts team receives hundreds of supplier invoices every week in PDF and scanned-image formats. Staff currently re-enter invoice information manually, which causes mistakes and can result in duplicate payments.

The application must allow a clerk to upload an invoice, automatically extract its information, validate the extracted data, identify possible duplicate invoices, and clearly show which invoices require human attention.

The system must help the clerk make an informed decision. It must NOT automatically approve or pay invoices.

## 2. Company Requirements — Mandatory

The final application must demonstrate the following:

1. Invoice upload through a web interface.
2. Extraction of structured invoice information.
3. Vendor information extraction.
4. Invoice number extraction.
5. Invoice date and due date extraction.
6. Line-item extraction.
7. Subtotal, tax and total extraction.
8. Identification of information that is safe to review versus information requiring human attention.
9. Human review of extracted information.
10. Handling of duplicate invoices.
11. Verification of extraction and validation results.
12. A clear explanation of assumptions and limitations.

The application must be small, usable and demonstrable. Avoid building an unnecessarily complex enterprise accounting platform.

## 3. Final Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Fetch API for backend communication

### Backend
- Java 21
- Spring Boot
- Maven
- Spring Web
- Spring Data JPA
- Jakarta Validation
- PostgreSQL Driver

### AI Integration
- Google Gemini API
- AI is used for extracting structured information from invoice documents.
- Gemini API calls must happen through the Java backend.
- Never expose the Gemini API key in frontend code.

### Database
- Supabase PostgreSQL
- Store processed invoice records, extracted information, review status and relevant validation results.

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: Supabase PostgreSQL

### Repository Structure

Create two independent GitHub repositories:

1. invoice-review-frontend
2. invoice-review-backend

The frontend and backend must have separate package configurations, README instructions and deployment configurations.

## 4. Application Workflow

The complete workflow must be:

1. Clerk opens the Invoice Review application.
2. Clerk selects and uploads an invoice.
3. Frontend validates the file type and size according to the documented limits.
4. Frontend sends the invoice to the backend using a multipart/form-data request.
5. Backend validates the upload.
6. Backend processes the document using the Gemini API.
7. Gemini returns structured invoice information.
8. Backend parses and validates the extracted information.
9. Backend checks whether the invoice may be a duplicate.
10. Backend determines which fields or checks require human attention.
11. Backend stores the processed invoice information in Supabase PostgreSQL.
12. Frontend displays the extracted invoice information.
13. Clerk can inspect and edit extracted values.
14. Clerk can save the reviewed information and record the review decision.
15. The application displays the final review status.

The system must never execute an actual payment.

## 5. Invoice Information to Extract

### Vendor Information
- Vendor or supplier name
- Vendor address, when available
- Vendor tax identification number, when available

### Invoice Information
- Invoice number
- Invoice date
- Due date
- Purchase order number, when available
- Currency

### Line Items
Each line item should contain:
- Description
- Quantity
- Unit price
- Line-item amount
- Tax rate, when available

### Financial Summary
- Subtotal
- Tax amount
- Total amount

### Extraction Rules
- Do not invent missing values.
- Missing values must be represented as null or an equivalent explicit missing state.
- Preserve the original extracted values for review.
- Do not silently modify values returned by the AI.
- Clearly distinguish extracted values from values corrected by the clerk.
- Preserve the source document or its reference when permitted by the storage and retention requirements.

## 6. Validation and Business Rules

Validation must be implemented in the Java backend, not trusted solely to the AI model.

### A. Required Field Validation
Check whether the required fields are present:
- Vendor name
- Invoice number
- Invoice date
- Line items, when applicable
- Invoice total

Missing or unreadable information must trigger human review.

### B. Financial Validation
- Calculate line-item amounts when quantity and unit price are available.
- Calculate the subtotal from line items when appropriate.
- Compare calculated subtotal with extracted subtotal.
- Compare extracted tax and total values.
- Check whether subtotal + tax agrees with invoice total, accounting for applicable rounding rules.
- Support multiple tax rates when applicable.
- Never silently replace the document's original values with calculated values.
- Flag mismatches for human review.

### C. Date Validation
- Check whether dates can be parsed.
- Identify missing or inconsistent dates.
- Do not assume an ambiguous date format without a documented rule.

### D. Duplicate Detection
Initial matching rule:
- Compare vendor identity and invoice number.
- Normalize harmless formatting differences before comparing.
- Check against previously processed invoices.
- Consider paid, pending and rejected records according to the confirmed duplicate scope.

Duplicate handling:
- Exact match: mark as a duplicate candidate.
- Similar but uncertain match: flag for human review.
- Do not automatically delete or reject an invoice.
- Do not automatically mark a different invoice as a duplicate based only on a similar total or vendor name.

### E. AI Extraction Confidence
- Preserve field-level confidence when supported by the API.
- If reliable confidence is unavailable, use explicit validation and missing-field indicators instead of inventing confidence percentages.
- Unreadable or uncertain information must be sent for human review.

## 7. Invoice Review Statuses

Use clear and understandable statuses.

### Processing
The invoice is currently being processed.

### Ready for Review
Extraction completed and no major validation issue was identified.

Important: Ready for Review does not mean automatically approved or safe to pay.

### Needs Attention
One or more fields are missing, uncertain or inconsistent.

### Possible Duplicate
The invoice matches a previously processed invoice or requires duplicate investigation.

### Processing Failed
The document could not be processed successfully.

### Reviewed
The clerk has completed the review and saved a review decision.

The final review decision must remain a human action.

## 8. Frontend Pages and Components

### A. Main Dashboard
Display:
- Total processed invoices
- Ready for Review count
- Needs Attention count
- Possible Duplicate count
- Recently processed invoices

Keep the dashboard simple and useful.

### B. Invoice Upload
Provide:
- File selection
- Drag-and-drop upload
- Supported format information
- File size information
- Upload progress or processing indicator
- Clear upload and processing error messages

### C. Invoice Review
Display:
- Uploaded invoice reference or preview
- Extracted vendor details
- Invoice number and dates
- Line items
- Subtotal, tax and total
- Validation results
- Duplicate warning, if applicable
- Fields requiring attention

Allow clerks to correct extracted values and save their review.

### D. Invoice History
Display previously processed invoices with:
- Invoice number
- Vendor
- Invoice date
- Total amount
- Processing/review status
- Duplicate indicator

Provide basic filtering by status and searching by invoice number or vendor where practical.

### Frontend Design Principles
- Professional, clean accounts-team interface.
- Clear visual hierarchy.
- Responsive layout.
- Avoid unnecessary animations and decorative elements.
- Important warnings must be easy to identify.
- Do not use color alone to communicate status.
- Every visible button must perform its intended action.
- Show loading, empty, success and error states.

## 9. Backend Modules

Organize backend responsibilities into separate packages.

Suggested structure:

com.invoicereview.backend
- config
- controller
- dto
- entity
- enums
- exception
- repository
- service
- validation
- ai
- util

### Main Backend Responsibilities

Invoice Controller:
- Upload invoice.
- Retrieve invoice details.
- Retrieve invoice history.
- Update corrected extracted information.
- Save review decision.

Invoice Service:
- Coordinate invoice processing.
- Apply business rules.
- Manage invoice status.

Gemini Service:
- Send invoice content to Gemini.
- Request structured JSON extraction.
- Parse the AI response.
- Handle malformed or incomplete AI responses.

Invoice Validation Service:
- Validate required fields.
- Validate dates.
- Calculate and compare financial totals.
- Generate review warnings.

Duplicate Detection Service:
- Compare vendor and invoice number.
- Identify exact and possible matches.
- Return duplicate information for review.

Repositories:
- Persist and retrieve invoice records and related information through Supabase PostgreSQL.

Exception Handling:
- Invalid file.
- Unsupported format.
- File too large.
- AI service failure.
- Invalid AI response.
- Database failure.
- Validation failure.

## 10. Database Design

Use PostgreSQL with a relational data model.

Suggested entities:

### Invoice
- id
- vendor_name
- vendor_address
- vendor_tax_id
- invoice_number
- invoice_date
- due_date
- currency
- subtotal
- tax_amount
- total_amount
- status
- duplicate_of_invoice_id, when applicable
- processing_error, when applicable
- created_at
- updated_at

### InvoiceLineItem
- id
- invoice_id
- description
- quantity
- unit_price
- amount
- tax_rate

### InvoiceReview
- id
- invoice_id
- review_status
- corrected_data or relevant correction fields
- reviewer_note
- reviewed_at

Use suitable numeric types for monetary values. Do not use floating-point types for financial calculations.

The schema may be refined when actual council requirements are received. Avoid unnecessary tables and complex relationships.

## 11. File and AI Processing Rules

- Validate file size and file type on the backend.
- Do not trust frontend-only validation.
- Do not accept arbitrary executable files.
- Process only documented supported formats.
- Handle multipage documents according to the confirmed requirements.
- Do not send unnecessary personal or sensitive information to external services.
- Never log API keys or complete confidential invoice content.
- Handle Gemini timeouts, rate limits, quota errors and malformed responses.
- Never treat a failed AI response as a successful extraction.
- Keep the original extracted information available for comparison with clerk corrections.
- Use environment variables for API keys and database credentials.

Do not assume that Gemini's free tier guarantees unlimited requests or production availability.

## 12. Security and Data Handling

- Keep Gemini API key in backend environment variables.
- Keep database credentials out of source code.
- Configure CORS for the deployed frontend origin.
- Validate and sanitize user inputs.
- Restrict uploaded files by format and size.
- Avoid exposing internal exceptions or stack traces to the frontend.
- Do not expose confidential invoice data in logs.
- Do not store original invoice files permanently unless required and permitted.
- Follow the confirmed data retention and hosting restrictions.

If authentication is not explicitly required for the challenge, document the demo access assumption and do not introduce an elaborate authentication system unnecessarily.

## 13. Testing and Verification

The submission must include at least five test invoices. Prefer six or more to cover different failure conditions.

Test cases:

1. Normal invoice:
   - Clear vendor information.
   - Invoice number and dates.
   - Multiple line items.
   - Correct subtotal, tax and total.

2. Poor-quality scanned invoice:
   - Difficult-to-read text.
   - Verify missing or uncertain fields are flagged.

3. Missing information:
   - Missing invoice number or date.
   - Verify that the invoice requires human review.

4. Duplicate invoice:
   - Process an invoice and upload the same invoice again.
   - Verify duplicate detection.

5. Financial mismatch:
   - Invoice with incorrect or inconsistent totals.
   - Verify backend validation catches the mismatch.

6. Multiple tax rates or multiple line items:
   - Verify extraction and financial checks.

For every test record:
- Test invoice identifier.
- Input document description.
- Expected result.
- Actual AI extraction.
- Validation result.
- What the AI got wrong.
- How the result was manually verified.
- Final review status.

Never claim a test passed unless it was actually executed.

## 14. Required Documentation

### README.md
Must contain:
1. Challenge name and developer name.
2. Problem explained in your own words.
3. Questions asked to the council.
4. Answers received and open questions.
5. Assumptions.
6. Features implemented.
7. Technology stack.
8. Architecture and workflow.
9. Local setup instructions.
10. Environment variables.
11. How to run frontend and backend.
12. How the application was verified.
13. Known limitations.
14. AI tools used and how they were used.
15. What could be improved with more time.
16. Live application link or demo recording link.

### Questions and Assumptions Note
Record:
- Questions sent to the council.
- Answers received.
- Questions still unanswered.
- Assumptions made for implementation.
- Decisions affected by those assumptions.

### Verification Log
Include at least five actual test invoices and their results.
Document extraction mistakes and how each result was checked.

### Demo Recording
Prepare a 3–5 minute demonstration showing:
1. Application overview.
2. Uploading an invoice.
3. Extracted information.
4. Validation warnings.
5. Duplicate detection.
6. Editing extracted information.
7. Saving a review decision.
8. Final status.

Do not demonstrate features that have not been implemented and tested.

## 15. Deployment

### Frontend
- Push frontend code to its own GitHub repository.
- Deploy on Vercel.
- Configure the backend API base URL through an environment variable.
- Verify the deployed frontend can communicate with the backend.

### Backend
- Push backend code to its own GitHub repository.
- Deploy on Render.
- Configure Gemini API key and Supabase database connection using environment variables.
- Verify backend health and API endpoints.
- Handle Render free-tier cold starts and service availability appropriately.

### Database
- Use Supabase PostgreSQL.
- Configure production database credentials securely.
- Verify schema creation and database connectivity.
- Never commit database passwords or connection strings.

## 16. Scope Restrictions

Do not build the following unless explicitly required:

- Actual payment execution.
- Bank integrations.
- Payment gateway integration.
- Complex accounting or ERP integrations.
- Multi-tenant enterprise architecture.
- Elaborate role and permission management.
- Email or SMS notifications.
- Subscription or billing systems.
- Advanced analytics.
- Unnecessary AI agents or multi-model orchestration.

Focus on invoice extraction, validation, duplicate detection and human review.

## 17. Implementation Order

Follow this sequence and do not skip verification:

1. Review and freeze requirements and assumptions.
2. Finalize frontend and backend repository structure.
3. Define database schema and invoice data contract.
4. Build backend upload and health-check APIs.
5. Connect backend to Supabase PostgreSQL.
6. Integrate Gemini invoice extraction.
7. Implement deterministic backend validation.
8. Implement duplicate detection.
9. Implement invoice review and correction APIs.
10. Build React dashboard and upload interface.
11. Build invoice review and history interfaces.
12. Connect frontend and backend.
13. Test complete workflows locally.
14. Deploy backend and frontend.
15. Execute verification invoice tests.
16. Prepare README, assumptions note and verification log.
17. Record the 3–5 minute demo.
18. Verify both GitHub repositories and submit the links.

## 18. Rules for Any AI Coding Agent

Any AI assistant or coding agent working on this project must follow these rules:

1. Read this entire plan before changing code.
2. Do not ask the developer to repeat information already documented here.
3. Do not change the approved technology stack.
4. Do not merge the frontend and backend repositories.
5. Do not invent requirements or claim unimplemented features.
6. Do not silently change database schema, API contracts or business rules.
7. Before implementing a major architectural change, explain the reason and wait for approval.
8. Prefer small, testable implementations.
9. Follow the existing project structure and naming conventions.
10. Do not introduce unnecessary dependencies.
11. Never hardcode secrets.
12. Do not expose the Gemini API key in the frontend.
13. Implement financial validation in the backend.
14. Never automatically approve or pay an invoice.
15. Handle missing and uncertain AI values explicitly.
16. Write and run relevant tests for implemented features.
17. Do not claim tests passed unless they were executed.
18. Update documentation when actual implementation differs from the plan.
19. Clearly report files changed, features implemented, commands executed and test results.
20. Preserve the deadline by prioritizing mandatory deliverables over optional enhancements.

## 19. Definition of Done

The project is ready for submission only when:

- Frontend and backend are in separate GitHub repositories.
- Frontend works on Vercel.
- Backend works on Render.
- Backend connects to Supabase PostgreSQL.
- Gemini extraction works through the backend.
- Required invoice fields are extracted where available.
- Missing and uncertain fields are flagged.
- Backend financial validation works.
- Duplicate detection works.
- Clerks can inspect and correct extracted values.
- Human review decisions can be saved.
- No automatic payment or approval is performed.
- At least five real test executions are documented.
- Known limitations are disclosed.
- README and Questions and Assumptions note are complete.
- Verification log is complete.
- Demo video is available.
- Submission form contains the correct links and AI usage disclosure.

**Final principle:** Build exactly what the challenge needs, verify what is built, and document what could not be confirmed or completed. Accuracy and transparency are more important than adding extra features.


Today's execution plan
Target: Working deployed application
Deadline: 13 Dec

1. Backend – Complete MVP
   - Field correction with old-value preservation
   - DTOs and REST APIs
   - Upload and file validation
   - Database integration
   - Gemini integration only if authorization is clear
2. Frontend – Build complete UI
   - Dashboard
   - Invoice upload
   - Invoice list
   - Invoice details and extracted fields
   - Validation warnings
   - Edit/correction interface
   - Mark as reviewed
3. Integration
   - React frontend with Spring Boot APIs
   - Upload and extraction flow
   - Error and loading states
   - Manual review workflow
4. Hosting
   - Backend → Render
   - Frontend → Vercel
   - Database → Supabase
   - Environment variables and CORS
5. Submission preparation
   - README
   - Questions & Assumptions
   - Verification Log
   - 3–5 minute demo video
   - Final GitHub and live links