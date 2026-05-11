// ── GET /shrimps/{id} response ─────────────────────────────────────────────

export interface ShrimpImportStatistics {
    totalNumberImport: number;
    totalQuantityImport: number;
    totalCostImport: number;
    avgImportPrice: number;
    latestImportPrice: number;
    latestImportDate: string; // YYYY-MM-DD
}

export interface ShrimpDetailResponse {
    id: number;
    shrimpName: string;
    statistics: ShrimpImportStatistics;
}

// ── POST /shrimps response ─────────────────────────────────────────────────

export interface ShrimpCreateResponse {
    id: number;
    nameShrimp: string;
}

// ── GET /shrimps/paginated response ────────────────────────────────────────

export interface ShrimpResponse {
    id: number;
    nameShrimp: string;
}

export interface ShrimpPageResponse {
    totalItems: number;
    currentPage: number;
    totalPages: number;
    shrimpList: ShrimpResponse[];
}
