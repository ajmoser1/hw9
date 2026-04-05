export type CompletionType = 'boolean' | 'number' | 'time';

export interface Habit {
    id: string;
    name: string;
    description: string;
    completionType: CompletionType;
    /** Target value for 'number' (e.g. 4 glasses) or 'time' (e.g. 20 minutes) */
    targetValue?: number;
    /** 7-element array [Sun, Mon, Tue, Wed, Thu, Fri, Sat] */
    frequencyDays: boolean[];
    /**
     * Completion records keyed by ISO date string (YYYY-MM-DD).
     * - For 'boolean' type: true/false
     * - For 'number'/'time' type: the recorded value
     */
    completions: Record<string, boolean | number>;
    /** ISO timestamp of creation for sort ordering */
    createdAt: string;
}

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const COMPLETION_TYPE_LABELS: Record<CompletionType, string> = {
    boolean: 'Yes / No',
    number: 'Number',
    time: 'Time',
};
