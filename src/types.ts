/**
 * Request and response types for the Partner Data API v1.
 *
 * A record type with an index signature names only the fields this SDK relies on;
 * the record carries more, reachable as `unknown`. The full field list is in your
 * tenant's OpenAPI document (`openApiUrl` from `whoami()`), except for the single-record
 * reads of leads, deals, agents and rental inquiries, which it declares as a free-form object.
 */

/** The pagination block every list endpoint returns next to `data`. */
export interface Pagination {
  /** 1-based page number. */
  page: number;
  /** Page size the server applied (it clamps the requested `limit`). */
  limit: number;
  /** Rows matching the query across all pages. */
  total: number;
}

export interface Page<T> {
  data: T[];
  pagination: Pagination;
}

/** The single-record envelope: `{ "data": … }`. */
export interface DataEnvelope<T> {
  data: T;
}

export interface Whoami {
  key: {
    id: number;
    name: string;
    /** The first characters of the key, for recognition. */
    prefix: string;
    /** The scopes the key holds, write scopes already expanded to include their read scope. */
    scopes: string[];
    expiresAt: string | null;
    createdAt: string;
  };
  /** The integration whose external-identifier namespace this key writes into; null for a key without one. */
  integration: { id: number; slug: string; name: string } | null;
  tenant: { host: string; baseUrl: string };
  rateLimit: { requestsPerMinute: number; authFailuresPerMinute: number };
  /** URL of the tenant's OpenAPI document for this API. */
  openApiUrl: string;
}

/** Fields shared by a project in a list and a project read by id. */
export interface Project {
  id: number;
  name: string;
  /** The stored source identifier, verbatim, whichever integration wrote it. */
  originalId: string | null;
  /** Your own identifier, when the record is bound to one in your key's integration namespace. */
  externalId: string | null;
  stage: string;
  createdAt: string;
  updatedAt: string | null;
  [field: string]: unknown;
}

export interface ProjectListItem extends Project {
  unitCount: number;
}

/** A unit's sale status. `GET /reference` marks which of them a write may set. */
export type UnitSaleType = "SALE" | "RESERVED" | "SOLD" | "RESALE" | "UNAVAILABLE";

/** Fields shared by a unit in a list and a unit read by id. */
export interface Unit {
  id: number;
  name: string;
  unitNumber: string;
  originalId: string | null;
  externalId: string | null;
  bedrooms: number;
  bathrooms: number;
  block: string | null;
  section: string | null;
  floor: number | null;
  /** Major units of `currency`. */
  startPrice: number;
  currency: string | null;
  saleType: UnitSaleType;
  createdAt: string;
  updatedAt: string | null;
  [field: string]: unknown;
}

export interface UnitListItem extends Unit {
  projectId: number;
  projectName: string;
}

export interface UnitDetail extends Unit {
  project: {
    id: number;
    name: string;
    stage: string;
    originalId: string | null;
    externalId: string | null;
    formattedAddress: string | null;
  };
}

/** Fields shared by a lead in a list and a lead read by id. */
export interface Lead {
  id: number;
  originalId: string | null;
  /**
   * The lead's id in the ad platform it arrived from; for a lead without an ad-intake record,
   * the stored source identifier (`originalId`), or null.
   */
  externalLeadId: string | null;
  source: string | null;
  createdAt: string;
  updatedAt: string | null;
  [field: string]: unknown;
}

/** A lead as `GET /leads` lists it and `PATCH /leads/{id}` answers. */
export interface LeadListItem extends Lead {
  name: string | null;
  phone: string | null;
  email: string | null;
  /** The id `leads.update()` names; `leads.getReference()` lists every status. */
  statusId: number | null;
  statusCode: string | null;
  statusLabel: string | null;
  /** The agency that brought the lead, kept when its agent moves on. */
  referralAgencyId: number | null;
  referralAgencyName: string | null;
}

export type LeadPriority = "low" | "medium" | "high";

/** The fields of a lead update that `fieldMask` may clear. */
export type LeadClearableField =
  | "lostReason"
  | "priority"
  | "assignedUserId"
  | "budget"
  | "bedrooms"
  | "unitTypeIds"
  | "projectId"
  | "placeId"
  | "callTime"
  | "company"
  | "source"
  | "sourceGroupCode";

/**
 * A sparse update of a lead's own fields: a field you leave out keeps its value, and a field is
 * cleared only when named in `fieldMask`. Who brought the lead and the buyer's name, phone and
 * email are not writable.
 */
export interface LeadUpdate {
  /** A status id from `leads.getReference()`; the tenant's transition rules apply. */
  statusId?: number;
  /** One of `lostReasons` from `leads.getReference()`; a lost status requires it. */
  lostReason?: string | null;
  priority?: LeadPriority | null;
  /** A CRM user id; the user must be staff who may see the lead. */
  assignedUserId?: number | null;
  /** Major units of the workspace's currency. */
  budget?: number | null;
  bedrooms?: number[] | null;
  /** Unit type ids from `GET /reference`. */
  unitTypeIds?: number[] | null;
  projectId?: number | null;
  /** A place id from `GET /reference`; clearing it clears the lead's address too. */
  placeId?: number | null;
  /** ISO 8601 instant of the agreed call. */
  callTime?: string | null;
  company?: string | null;
  source?: string | null;
  /** A code from `GET /source-groups`. */
  sourceGroupCode?: string | null;
  /**
   * Added to the lead as one new note; never replaces the notes already there. Not idempotent:
   * a retried request adds it again.
   */
  note?: string;
  /** Values keyed by the custom field's name or label; a null value clears that field. */
  customFields?: Record<string, string | number | boolean | null>;
  fieldMask?: LeadClearableField[];
}

/** A lead status as `GET /lead-reference` lists it. */
export interface LeadReferenceStatus {
  id: number;
  /** Not unique: every status a workspace added is `CUSTOM`, which is why an update names the id. */
  code: string;
  label: string;
  /** The board the status belongs to; an agent's lead is on `AGENT`. */
  pipeline: "DIRECT" | "AGENT" | "BOTH";
  /** A closed status ends the lead's work. */
  isClosed: boolean;
  /** False for the status only a deal conversion sets; an update naming it is refused. */
  writable: boolean;
}

/** The ids and words a lead update may name. */
export interface LeadReference {
  /** The workspace's active statuses in board order. */
  statuses: LeadReferenceStatus[];
  lostReasons: string[];
  priorities: string[];
}

/**
 * One unit or one project, named by exactly one identifier: a QubeHub id, or the record's
 * `originalId` verbatim, as the reads return it.
 */
export type LeadInterestTarget =
  | { unitId: number; unitOriginalId?: never; projectId?: never; projectOriginalId?: never }
  | { unitOriginalId: string; unitId?: never; projectId?: never; projectOriginalId?: never }
  | { projectId: number; unitId?: never; unitOriginalId?: never; projectOriginalId?: never }
  | { projectOriginalId: string; unitId?: never; unitOriginalId?: never; projectId?: never };

/** A unit or project a buyer is interested in, as the lead card shows it. */
export interface LeadInterest {
  id: number;
  projectId: number;
  projectOriginalId: string | null;
  projectName: string;
  /** Null for an interest in the project as a whole. */
  unitId: number | null;
  unitOriginalId: string | null;
  unitName: string | null;
  createdAt: string;
}

/** Exactly one of `email` or `phone`, as the person typed it. */
export type ContactLookupQuery = { email: string; phone?: never } | { phone: string; email?: never };

/** One phone or email of a contact: the primary first, then the extra ones. */
export interface ContactPoint {
  /** Null for the primary value. */
  id: number | null;
  value: string;
  /** `WORK`, `PERSONAL`, `HOME` or `OTHER`; null for the primary value. */
  label: string | null;
  primary: boolean;
}

export interface ContactUnitRef {
  unitId: number;
  /** The unit's id in the system it was loaded from. */
  unitOriginalId: string | null;
  projectId: number;
}

export interface ContactDealUnit extends ContactUnitRef {
  /** `SENT` and `INTERESTED` are offers; `AGREED` is the unit the deal reserves or sells. */
  status: string;
}

export interface ContactDeal {
  id: number;
  statusCode: string | null;
  statusLabel: string | null;
  units: ContactDealUnit[];
  createdAt: string;
  updatedAt: string | null;
}

export interface ContactLead {
  id: number;
  originalId: string | null;
  statusCode: string | null;
  statusLabel: string | null;
  /** The lead is still being worked: no status yet, or a status that does not close it. */
  isOpen: boolean;
  /** The lead reached qualification; moving on to a deal keeps it qualified. */
  isQualified: boolean;
  lostReason: string | null;
  projectId: number | null;
  assignedUserId: number | null;
  deals: ContactDeal[];
  createdAt: string;
  updatedAt: string | null;
}

export interface ContactOwnership extends ContactUnitRef {
  ownershipId: number;
  /** `OWNER` or `CO_OWNER`. */
  role: string;
}

/** A contact that matches a lookup, with its leads, their deals and the units the person owns. */
export interface ContactMatch {
  /** The one id that stays the same from lead to deal to owner. */
  id: number;
  name: string | null;
  /** The primary email. */
  email: string | null;
  /** The primary phone. */
  phone: string | null;
  phones: ContactPoint[];
  emails: ContactPoint[];
  leads: ContactLead[];
  ownerships: ContactOwnership[];
}

/** An ISO 8601 instant as a string, or a `Date` the SDK serializes for you. */
export type Instant = string | Date;

/** Paging parameters every list endpoint accepts. */
export interface PageParams {
  /** 1-based page number. Defaults to 1. */
  page?: number;
  /** Rows per page. The server defaults to 100 and caps it at 500. */
  limit?: number;
}

/** Filters the project and unit lists accept. */
export interface CatalogListParams extends PageParams {
  updatedSince?: Instant;
  createdSince?: Instant;
  includeCustomFields?: boolean;
  includeMedia?: boolean;
  /** One record by your own identifier (needs a key bound to an integration). */
  externalId?: string;
  /** Records bound (true) or not yet bound (false) to an identifier in your key's namespace (needs a key bound to an integration). */
  hasExternalId?: boolean;
}

export type ProjectListParams = CatalogListParams;

export interface UnitListParams extends CatalogListParams {
  /** Only the units of this project (its QubeHub id). */
  projectId?: number;
}

export interface LeadListParams extends PageParams {
  updatedSince?: Instant;
  createdSince?: Instant;
  includeCustomFields?: boolean;
  includeActivities?: boolean;
}

export interface LeadGetParams {
  includeActivities?: boolean;
}
