import { HabitProvider } from '@/contexts/HabitContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <HabitProvider>
        <Stack>
          <Stack.Screen
            name="index"
            options={{
              title: 'My Habits',
            }}
          />
          <Stack.Screen
            name="habit-form"
            options={({ route }) => ({
              title: (route.params as any)?.id ? 'Edit Habit' : 'New Habit',
            })}
          />
        </Stack>
      </HabitProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
