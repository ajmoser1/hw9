import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHabits } from '@/hooks/useHabits';
import type { CompletionType, Habit } from '@/types/habit';
import { COMPLETION_TYPE_LABELS, DAY_LABELS } from '@/types/habit';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

function generateId(): string {
    // Simple UUID v4-like generator using Math.random
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

export default function HabitFormScreen() {
    const router = useRouter();
    const navigation = useNavigation();
    const { id } = useLocalSearchParams<{ id?: string }>();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const { habits, addHabit, updateHabit } = useHabits();

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [completionType, setCompletionType] = useState<CompletionType>('boolean');
    const [targetValue, setTargetValue] = useState('');
    const [frequencyDays, setFrequencyDays] = useState<boolean[]>(
        new Array(7).fill(true)
    );

    const isEditing = !!id;

    // Pre-fill form when editing
    useEffect(() => {
        if (id && habits.length > 0) {
            const existing = habits.find((h) => h.id === id);
            if (existing) {
                setName(existing.name);
                setDescription(existing.description);
                setCompletionType(existing.completionType);
                setTargetValue(existing.targetValue?.toString() ?? '');
                setFrequencyDays([...existing.frequencyDays]);
            }
        }
    }, [id, habits]);

    // Update header title for edit mode
    useLayoutEffect(() => {
        navigation.setOptions({
            title: isEditing ? 'Edit Habit' : 'New Habit',
        });
    }, [isEditing, navigation]);

    const toggleDay = (index: number) => {
        setFrequencyDays((prev) => {
            const updated = [...prev];
            updated[index] = !updated[index];
            return updated;
        });
    };

    const handleSave = async () => {
        const trimmedName = name.trim();
        if (!trimmedName) {
            Alert.alert('Validation Error', 'Please enter a habit name.');
            return;
        }

        if (!frequencyDays.some(Boolean)) {
            Alert.alert('Validation Error', 'Please select at least one day.');
            return;
        }

        if (completionType !== 'boolean') {
            const numericTarget = parseFloat(targetValue);
            if (!targetValue.trim() || isNaN(numericTarget) || numericTarget <= 0) {
                Alert.alert(
                    'Validation Error',
                    `Please enter a valid target ${completionType === 'time' ? '(minutes)' : 'value'}.`
                );
                return;
            }
        }

        try {
            const habitData: Habit = {
                id: id ?? generateId(),
                name: trimmedName,
                description: description.trim(),
                completionType,
                targetValue:
                    completionType !== 'boolean' ? parseFloat(targetValue) : undefined,
                frequencyDays,
                completions: {},
                createdAt: new Date().toISOString(),
            };

            if (isEditing) {
                // Preserve existing completions and createdAt
                const existing = habits.find((h) => h.id === id);
                if (existing) {
                    habitData.completions = existing.completions;
                    habitData.createdAt = existing.createdAt;
                }
                await updateHabit(habitData);
            } else {
                await addHabit(habitData);
            }

            // Reset form
            setName('');
            setDescription('');
            setCompletionType('boolean');
            setTargetValue('');
            setFrequencyDays(new Array(7).fill(true));

            router.back();
        } catch (error) {
            console.error('Failed to save habit:', error);
            Alert.alert('Error', 'Failed to save habit. Please try again.');
        }
    };

    const dynamicStyles = getDynamicStyles(colorScheme);

    return (
        <KeyboardAvoidingView
            style={[styles.flex, dynamicStyles.container]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Name */}
                <Text style={dynamicStyles.label}>Habit Name *</Text>
                <TextInput
                    style={dynamicStyles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Drink water"
                    placeholderTextColor={colors.icon}
                    maxLength={100}
                    returnKeyType="next"
                />

                {/* Description */}
                <Text style={dynamicStyles.label}>Description</Text>
                <TextInput
                    style={[dynamicStyles.input, styles.multilineInput]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Optional description"
                    placeholderTextColor={colors.icon}
                    multiline
                    numberOfLines={3}
                    maxLength={300}
                />

                {/* Completion Type */}
                <Text style={dynamicStyles.label}>Completion Type</Text>
                <View style={styles.typeRow}>
                    {(['boolean', 'number', 'time'] as CompletionType[]).map((type) => (
                        <TouchableOpacity
                            key={type}
                            style={[
                                styles.typeButton,
                                dynamicStyles.typeButton,
                                completionType === type && dynamicStyles.typeButtonActive,
                            ]}
                            onPress={() => setCompletionType(type)}
                            activeOpacity={0.7}
                        >
                            <Text
                                style={[
                                    styles.typeButtonText,
                                    dynamicStyles.typeButtonText,
                                    completionType === type && dynamicStyles.typeButtonTextActive,
                                ]}
                            >
                                {COMPLETION_TYPE_LABELS[type]}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Target Value (for number/time) */}
                {completionType !== 'boolean' && (
                    <>
                        <Text style={dynamicStyles.label}>
                            {completionType === 'time' ? 'Target (minutes)' : 'Target Value'}
                        </Text>
                        <TextInput
                            style={dynamicStyles.input}
                            value={targetValue}
                            onChangeText={setTargetValue}
                            placeholder={
                                completionType === 'time' ? 'e.g. 20' : 'e.g. 4'
                            }
                            placeholderTextColor={colors.icon}
                            keyboardType="numeric"
                            returnKeyType="done"
                        />
                    </>
                )}

                {/* Frequency */}
                <Text style={dynamicStyles.label}>Days of the Week</Text>
                <View style={styles.daysRow}>
                    {DAY_LABELS.map((day, index) => (
                        <TouchableOpacity
                            key={day}
                            style={[
                                styles.dayButton,
                                dynamicStyles.dayButton,
                                frequencyDays[index] && dynamicStyles.dayButtonActive,
                            ]}
                            onPress={() => toggleDay(index)}
                            activeOpacity={0.7}
                        >
                            <Text
                                style={[
                                    styles.dayButtonText,
                                    dynamicStyles.dayButtonText,
                                    frequencyDays[index] && dynamicStyles.dayButtonTextActive,
                                ]}
                            >
                                {day}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: colors.tint }]}
                    onPress={handleSave}
                    activeOpacity={0.8}
                >
                    <Text style={styles.saveButtonText}>
                        {isEditing ? 'Save Changes' : 'Create Habit'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

function getDynamicStyles(colorScheme: 'light' | 'dark') {
    const colors = Colors[colorScheme];
    const isDark = colorScheme === 'dark';

    return StyleSheet.create({
        container: {
            backgroundColor: colors.background,
        },
        label: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 8,
            marginTop: 20,
        },
        input: {
            backgroundColor: isDark ? '#1E2022' : '#F8F9FA',
            borderWidth: 1,
            borderColor: isDark ? '#2A2D30' : '#E0E3E7',
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 16,
            color: colors.text,
        },
        typeButton: {
            backgroundColor: isDark ? '#1E2022' : '#F8F9FA',
            borderColor: isDark ? '#2A2D30' : '#E0E3E7',
        },
        typeButtonActive: {
            backgroundColor: colors.tint,
            borderColor: colors.tint,
        },
        typeButtonText: {
            color: colors.text,
        },
        typeButtonTextActive: {
            color: '#fff',
        },
        dayButton: {
            backgroundColor: isDark ? '#1E2022' : '#F8F9FA',
            borderColor: isDark ? '#2A2D30' : '#E0E3E7',
        },
        dayButtonActive: {
            backgroundColor: colors.tint,
            borderColor: colors.tint,
        },
        dayButtonText: {
            color: colors.text,
        },
        dayButtonTextActive: {
            color: '#fff',
        },
    });
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    multilineInput: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    typeRow: {
        flexDirection: 'row',
        gap: 10,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    typeButtonText: {
        fontSize: 13,
        fontWeight: '600',
    },
    daysRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 6,
    },
    dayButton: {
        flex: 1,
        aspectRatio: 1,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: 48,
    },
    dayButtonText: {
        fontSize: 12,
        fontWeight: '600',
    },
    saveButton: {
        marginTop: 32,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '600',
    },
});
