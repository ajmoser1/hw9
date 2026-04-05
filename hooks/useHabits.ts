import * as storage from '@/services/storage';
import type { Habit } from '@/types/habit';
import { useCallback, useEffect, useState } from 'react';

/** Returns today's date as YYYY-MM-DD */
function getTodayKey(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function useHabits() {
    const [habits, setHabits] = useState<Habit[]>([]);
    const [loading, setLoading] = useState(true);

    const loadHabits = useCallback(async () => {
        setLoading(true);
        try {
            const data = await storage.getHabits();
            // Sort by creation date, oldest first
            data.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            setHabits(data);
        } catch (error) {
            console.error('Error loading habits:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadHabits();
    }, [loadHabits]);

    const addHabit = useCallback(async (habit: Habit) => {
        await storage.addHabit(habit);
        await loadHabits();
    }, [loadHabits]);

    const updateHabit = useCallback(async (habit: Habit) => {
        await storage.updateHabit(habit);
        await loadHabits();
    }, [loadHabits]);

    const deleteHabit = useCallback(async (id: string) => {
        await storage.deleteHabit(id);
        await loadHabits();
    }, [loadHabits]);

    const toggleCompletion = useCallback(async (habit: Habit) => {
        const dateKey = getTodayKey();
        const updated = { ...habit, completions: { ...habit.completions } };

        if (habit.completionType === 'boolean') {
            updated.completions[dateKey] = !updated.completions[dateKey];
        } else {
            // For number/time types, toggle between 0 and target value
            const current = updated.completions[dateKey];
            if (current) {
                updated.completions[dateKey] = 0;
            } else {
                updated.completions[dateKey] = habit.targetValue ?? 1;
            }
        }

        await storage.updateHabit(updated);
        await loadHabits();
    }, [loadHabits]);

    const isCompletedToday = useCallback((habit: Habit): boolean => {
        const dateKey = getTodayKey();
        const val = habit.completions[dateKey];
        if (habit.completionType === 'boolean') {
            return val === true;
        }
        return typeof val === 'number' && val > 0;
    }, []);

    const isDueToday = useCallback((habit: Habit): boolean => {
        const dayIndex = new Date().getDay(); // 0 = Sunday
        return habit.frequencyDays[dayIndex];
    }, []);

    return {
        habits,
        loading,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleCompletion,
        isCompletedToday,
        isDueToday,
        refresh: loadHabits,
    };
}
