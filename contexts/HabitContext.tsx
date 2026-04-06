import { useHabits } from '@/hooks/useHabits';
import React, { createContext, useContext } from 'react';

type HabitContextType = ReturnType<typeof useHabits>;

const HabitContext = createContext<HabitContextType | null>(null);

export function HabitProvider({ children }: { children: React.ReactNode }) {
    const habits = useHabits();
    return (
        <HabitContext.Provider value={habits}>
            {children}
        </HabitContext.Provider>
    );
}

export function useHabitContext(): HabitContextType {
    const context = useContext(HabitContext);
    if (!context) {
        throw new Error('useHabitContext must be used within a HabitProvider');
    }
    return context;
}
