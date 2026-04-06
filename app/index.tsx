import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHabitContext } from '@/contexts/HabitContext';
import type { Habit } from '@/types/habit';
import { COMPLETION_TYPE_LABELS, DAY_LABELS } from '@/types/habit';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HabitListScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const {
        habits,
        loading,
        toggleCompletion,
        deleteHabit,
        isCompletedToday,
        isDueToday,
        refresh,
    } = useHabitContext();

    // Refresh habits whenever the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            refresh();
        }, [refresh])
    );

    const handleHabitPress = (habit: Habit) => {
        const completed = isCompletedToday(habit);
        Alert.alert(
            habit.name,
            habit.description || undefined,
            [
                {
                    text: completed ? 'Mark Incomplete' : 'Mark Complete',
                    onPress: () => toggleCompletion(habit),
                },
                {
                    text: 'Edit',
                    onPress: () => router.push(`/habit-form?id=${habit.id}`),
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => confirmDelete(habit),
                },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const confirmDelete = (habit: Habit) => {
        Alert.alert(
            'Delete Habit',
            `Are you sure you want to delete "${habit.name}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteHabit(habit.id),
                },
            ]
        );
    };

    const getScheduleText = (habit: Habit): string => {
        const allSelected = habit.frequencyDays.every(Boolean);
        if (allSelected) return 'Every day';
        const days = habit.frequencyDays
            .map((selected, i) => (selected ? DAY_LABELS[i] : null))
            .filter(Boolean);
        return days.join(', ');
    };

    const dynamicStyles = getDynamicStyles(colorScheme);

    const renderHabitCard = ({ item }: { item: Habit }) => {
        const completed = isCompletedToday(item);
        const dueToday = isDueToday(item);

        return (
            <TouchableOpacity
                style={[dynamicStyles.card, completed && dynamicStyles.cardCompleted]}
                onPress={() => handleHabitPress(item)}
                activeOpacity={0.7}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.cardTitleRow}>
                        <View
                            style={[
                                styles.statusDot,
                                completed
                                    ? styles.statusDotComplete
                                    : dueToday
                                        ? styles.statusDotDue
                                        : styles.statusDotIdle,
                            ]}
                        />
                        <Text
                            style={[dynamicStyles.cardTitle, completed && styles.completedText]}
                            numberOfLines={1}
                        >
                            {item.name}
                        </Text>
                    </View>
                    <View style={[styles.typeBadge, dynamicStyles.typeBadge]}>
                        <Text style={[styles.typeBadgeText, dynamicStyles.typeBadgeText]}>
                            {COMPLETION_TYPE_LABELS[item.completionType]}
                        </Text>
                    </View>
                </View>

                {item.description ? (
                    <Text style={dynamicStyles.cardDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                ) : null}

                <Text style={dynamicStyles.cardSchedule}>{getScheduleText(item)}</Text>

                {item.completionType !== 'boolean' && item.targetValue != null && (
                    <Text style={dynamicStyles.cardTarget}>
                        Target: {item.targetValue} {item.completionType === 'time' ? 'min' : ''}
                    </Text>
                )}
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.centered, dynamicStyles.container]} edges={['bottom']}>
                <ActivityIndicator size="large" color={colors.tint} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.flex, dynamicStyles.container]} edges={['bottom']}>
            {habits.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>📋</Text>
                    <Text style={dynamicStyles.emptyTitle}>No habits yet</Text>
                    <Text style={dynamicStyles.emptySubtitle}>
                        Create your first habit to get started
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={habits}
                    renderItem={renderHabitCard}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={refresh} />
                    }
                />
            )}

            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.tint }]}
                onPress={() => router.push('/habit-form')}
                activeOpacity={0.8}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

function getDynamicStyles(colorScheme: 'light' | 'dark') {
    const colors = Colors[colorScheme];
    const isDark = colorScheme === 'dark';

    return StyleSheet.create({
        container: {
            backgroundColor: colors.background,
        },
        card: {
            backgroundColor: isDark ? '#1E2022' : '#F8F9FA',
            borderRadius: 14,
            padding: 16,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: isDark ? '#2A2D30' : '#E8EAED',
        },
        cardCompleted: {
            borderColor: isDark ? '#1B5E20' : '#A5D6A7',
            backgroundColor: isDark ? '#1A2E1A' : '#F1F8E9',
        },
        cardTitle: {
            fontSize: 17,
            fontWeight: '600',
            color: colors.text,
            flex: 1,
        },
        cardDescription: {
            fontSize: 14,
            color: colors.icon,
            marginTop: 6,
            lineHeight: 20,
        },
        cardSchedule: {
            fontSize: 12,
            color: colors.icon,
            marginTop: 8,
        },
        cardTarget: {
            fontSize: 12,
            color: colors.tint,
            marginTop: 4,
            fontWeight: '500',
        },
        emptyTitle: {
            fontSize: 20,
            fontWeight: '600',
            color: colors.text,
            marginTop: 16,
        },
        emptySubtitle: {
            fontSize: 15,
            color: colors.icon,
            marginTop: 8,
            textAlign: 'center',
        },
        typeBadge: {
            backgroundColor: isDark ? '#2A2D30' : '#E8EAED',
        },
        typeBadgeText: {
            color: colors.icon,
        },
    });
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    statusDotComplete: {
        backgroundColor: '#4CAF50',
    },
    statusDotDue: {
        backgroundColor: '#FF9800',
    },
    statusDotIdle: {
        backgroundColor: '#9E9E9E',
    },
    completedText: {
        textDecorationLine: 'line-through',
        opacity: 0.7,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    typeBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    emptyIcon: {
        fontSize: 48,
    },
    fab: {
        position: 'absolute',
        bottom: 32,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
    },
    fabText: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '300',
        marginTop: -1,
    },
});
