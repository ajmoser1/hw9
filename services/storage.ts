import type { Habit } from '@/types/habit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HABITS_KEY = '@habit_tracker_habits';

/**
 * Load all habits from local storage.
 * Returns an empty array if nothing is stored or on error.
 */
export async function getHabits(): Promise<Habit[]> {
    try {
        const json = await AsyncStorage.getItem(HABITS_KEY);
        if (json != null) {
            return JSON.parse(json) as Habit[];
        }
        return [];
    } catch (error) {
        console.error('Failed to load habits:', error);
        return [];
    }
}

/**
 * Persist the full habits array to local storage.
 */
export async function saveHabits(habits: Habit[]): Promise<void> {
    try {
        await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    } catch (error) {
        console.error('Failed to save habits:', error);
        throw error;
    }
}

/**
 * Add a new habit to storage.
 */
export async function addHabit(habit: Habit): Promise<void> {
    const habits = await getHabits();
    habits.push(habit);
    await saveHabits(habits);
}

/**
 * Update an existing habit by ID.
 */
export async function updateHabit(updated: Habit): Promise<void> {
    const habits = await getHabits();
    const index = habits.findIndex((h) => h.id === updated.id);
    if (index === -1) {
        throw new Error(`Habit with id ${updated.id} not found`);
    }
    habits[index] = updated;
    await saveHabits(habits);
}

/**
 * Delete a habit by ID.
 */
export async function deleteHabit(id: string): Promise<void> {
    const habits = await getHabits();
    const filtered = habits.filter((h) => h.id !== id);
    await saveHabits(filtered);
}
