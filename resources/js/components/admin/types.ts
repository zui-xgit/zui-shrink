export type ConversionRowStatus =
    | 'success'
    | 'pending'
    | 'failed'
    | 'processing';

export interface ConversionRow {
    id: number;
    original_name: string;
    mime_type: string | null;
    target_format: string;
    status: ConversionRowStatus;
    original_size: number;
    output_size: number | null;
    error_message: string | null;
    created_at: string | null;
    updated_at: string | null;
    duration_seconds: number | null;
}

export type ConversionFilterStatus = '' | 'success' | 'pending' | 'failed';

export interface ConversionFilters {
    status: ConversionFilterStatus;
    search: string;
}

export interface ConversionPagination {
    data: ConversionRow[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface AdminConversionsPageProps {
    conversions: ConversionPagination;
    filters: ConversionFilters;
}

export interface HealthCounts {
    pending: number;
    processing: number;
    success: number;
    failed: number;
    total: number;
}

export interface HealthFailure {
    id: number;
    original_name: string;
    original_size: number;
    target_format: string;
    error_message: string | null;
    created_at: string | null;
}

export interface HealthReport {
    generated_at: string;
    counts: HealthCounts;
    failed_last_24h: number;
    succeeded_last_24h: number;
    oldest_queued_at: string | null;
    latest_failure_at: string | null;
    recent_failures: HealthFailure[];
}

export interface HealthPageProps {
    report: HealthReport;
}

export interface TrendPoint {
    date: string;
    label: string;
    count: number;
}

export interface NameCount {
    label: string;
    count: number;
}

export interface OverviewStats {
    generated_at: string;
    total_conversions: number;
    conversions_today: number;
    conversions_this_week: number;
    week_starts_at: string;
    success_count: number;
    pending_count: number;
    failed_count: number;
    success_rate: number | null;
    avg_processing_ms: number | null;
    trend_days: number;
    trend: TrendPoint[];
    top_sources: NameCount[];
    top_targets: NameCount[];
}

export interface OverviewPageProps {
    [key: string]: unknown;
    stats: OverviewStats;
}

export type BatchSort = 'recent' | 'largest';

export interface AbuseLimitsStats {
    conversions_last_hour: number;
    conversions_previous_hour: number;
    failed_last_hour: number;
    failed_previous_hour: number;
    volume_last_hour_bytes: number;
    volume_24h_bytes: number;
    largest_file_bytes: number | null;
    largest_file_name: string | null;
    largest_file_batch_id: string | null;
    largest_file_at: string | null;
    largest_batch_bytes: number | null;
    largest_batch_files: number | null;
    largest_batch_id: string | null;
    total_conversions: number;
    total_batches: number;
    total_failed: number;
    generated_at: string;
}

export interface BatchRow {
    batch_id: string;
    file_count: number;
    total_input_bytes: number;
    success_count: number;
    failed_count: number;
    pending_count: number;
    first_at: string | null;
    last_at: string | null;
}

export interface ActivityEvent {
    id: number;
    batch_id: string;
    original_name: string;
    original_size: number;
    target_format: string;
    status: string;
    error_message: string | null;
    created_at: string | null;
    is_large: boolean;
}

export interface AbuseLimitsThresholds {
    large_file_bytes: number;
    high_volume_batch_files: number;
    high_volume_batch_bytes: number;
}

export interface AbuseLimitsPageProps {
    stats: AbuseLimitsStats;
    batches: BatchRow[];
    events: ActivityEvent[];
    batchSort: BatchSort;
    thresholds: AbuseLimitsThresholds;
}
