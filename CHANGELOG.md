# Changelog

All notable changes to this package are documented here. The project follows [Semantic Versioning](https://semver.org/).

## 0.2.0 (2026-12-15)

- Lead writes: `leads.update()` (`PATCH /leads/{id}`, a sparse update of a lead's status, assignee, requirements and notes, applied as a manager's edit) and `leads.getReference()` (`GET /lead-reference`, the status ids, lost reasons and priorities an update may name). `leads.update()` needs `leads:write`; `leads.getReference()` needs `leads:read`.
- A lead's interests: `leads.listInterests()`, `leads.addInterests()` and `leads.removeInterests()`, naming each unit or project by exactly one of `unitId`, `unitOriginalId`, `projectId` or `projectOriginalId`.
- `contacts.lookup()` (`GET /contacts/lookup`) finds who a person is by email or phone: each matching contact with every phone and email, its leads, their deals and the units the person owns.
- `LeadListItem` gains `statusId`, `referralAgencyId` and `referralAgencyName`.
- `Unit.saleType` is typed as `UnitSaleType` (`SALE`, `RESERVED`, `SOLD`, `RESALE`, `UNAVAILABLE`) instead of `string`. Code that assigned it to a `string` keeps compiling; code that compared it against other strings no longer does.

## 0.1.0 (2026-11-05)

First release.

- `QubeHubClient` for the QubeHub Partner Data API v1: `whoami()`, project, unit and lead reads, and a generic `request()` for every other operation.
- `listAll()` and `paginate()` async iterators over paginated lists.
- HTTPS only (plain HTTP for a loopback host), and redirects are never followed, so the API key reaches only the configured host.
- `QubeHubApiError` with `status`, `errorCode`, `message`, `details` and `retryAfterSeconds` from the API's error envelope.
- `verifyWebhookSignature()` for the `X-Signature-256` header, with a timestamp tolerance and constant-time comparison.
- `parseWebhookEvent()` with types for entity events and the CRM's test event.
