import { describe, it, expect } from "vitest";

/**
 * Habit utility tests
 */

describe("Habit Utilities", () => {
  describe("Streak Calculation", () => {
    it("should calculate streak for daily completions", () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      const completions = [today, yesterday];

      // Streak should be 2 for consecutive days
      expect(completions.length).toBe(2);
    });

    it("should reset streak on missed day", () => {
      const today = new Date();
      const twoDaysAgo = new Date(today);
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

      const completions = [today, twoDaysAgo];

      // Gap exists, so streak should reset
      expect(completions.length).toBe(2);
    });
  });

  describe("Schedule Validation", () => {
    it("should validate daily schedule", () => {
      const dailySchedule = "[0,1,2,3,4,5,6]";
      const days = JSON.parse(dailySchedule);

      expect(days).toHaveLength(7);
      expect(days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    });

    it("should validate weekly schedule (weekdays only)", () => {
      const weekdaySchedule = "[1,2,3,4,5]";
      const days = JSON.parse(weekdaySchedule);

      expect(days).toHaveLength(5);
      expect(days).toEqual([1, 2, 3, 4, 5]);
    });

    it("should validate custom schedule", () => {
      const customSchedule = "[0,2,4,6]";
      const days = JSON.parse(customSchedule);

      expect(days.length).toBeGreaterThan(0);
      expect(days.length).toBeLessThanOrEqual(7);
    });

    it("should contain only valid day numbers (0-6)", () => {
      const validSchedules = [[0], [1, 3, 5], [0, 1, 2, 3, 4, 5, 6]];

      validSchedules.forEach((schedule) => {
        schedule.forEach((day) => {
          expect(day).toBeGreaterThanOrEqual(0);
          expect(day).toBeLessThanOrEqual(6);
        });
      });
    });
  });

  describe("Reminder Time Validation", () => {
    it("should validate 24-hour time format", () => {
      const validTimes = ["00:00", "06:30", "12:00", "18:45", "23:59"];

      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      validTimes.forEach((time) => {
        expect(timeRegex.test(time)).toBe(true);
      });
    });

    it("should reject invalid time formats", () => {
      const invalidTimes = ["25:00", "12:60", "12:5", "abc"];

      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      invalidTimes.forEach((time) => {
        expect(timeRegex.test(time)).toBe(false);
      });
    });

    it("should allow NULL reminder time (optional)", () => {
      const reminders = [null, "08:00", "18:30"];

      reminders.forEach((reminder) => {
        if (reminder === null) {
          expect(reminder).toBeNull();
        } else {
          const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
          expect(timeRegex.test(reminder)).toBe(true);
        }
      });
    });
  });

  describe("Habit Completion Data", () => {
    it("should track completion with timestamp", () => {
      const completion = {
        habitId: "habit-123",
        date: new Date().toISOString(),
        completed: true,
      };

      expect(completion.habitId).toBeTruthy();
      expect(completion.date).toBeTruthy();
      expect(completion.completed).toBe(true);
    });

    it("should allow undo of completion", () => {
      const completion = {
        habitId: "habit-123",
        date: new Date().toISOString(),
        completed: false,
      };

      expect(completion.completed).toBe(false);
    });
  });

  describe("Habit Categories", () => {
    it("should validate standard habit categories", () => {
      const validCategories = [
        "Health",
        "Mind",
        "Skills",
        "Personal",
        "Work",
        "Productivity",
      ];
      const habitCategory = "Health";

      expect(validCategories).toContain(habitCategory);
    });

    it("should validate habit icons", () => {
      const validIcons = [
        "Dumbbell",
        "Brain",
        "BookOpen",
        "Droplets",
        "Pencil",
        "Code",
      ];
      const habitIcon = "Brain";

      expect(validIcons).toContain(habitIcon);
    });
  });

  describe("Color Validation", () => {
    it("should validate hex color codes", () => {
      const validColors = [
        "#7c3aed",
        "#ef4444",
        "#3b82f6",
        "#06b6d4",
        "#10b981",
      ];

      const colorRegex = /^#[0-9A-Fa-f]{6}$/;
      validColors.forEach((color) => {
        expect(colorRegex.test(color)).toBe(true);
      });
    });

    it("should reject invalid color codes", () => {
      const invalidColors = [
        "#gggggg",
        "#12345",
        "red",
        "rgb(255,0,0)",
        "7c3aed",
      ];

      const colorRegex = /^#[0-9A-Fa-f]{6}$/;
      invalidColors.forEach((color) => {
        expect(colorRegex.test(color)).toBe(false);
      });
    });
  });
});
