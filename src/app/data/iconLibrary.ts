import React from 'react';
import {
  Heart, Activity, Dumbbell, Apple, Droplets,
  Brain, BookOpen, Lightbulb, Star,
  Code, Target, CheckSquare, Clipboard,
  Briefcase, DollarSign, Coins, Users, UserPlus,
  GraduationCap, Music, Palette, Coffee,
  Moon, Sun, Shield, Zap, Sparkles, Smile,
  Plane, Camera, Bike, Trophy, Timer,
  Waves, Wind, Flame, Mountain, Trees, Flower2,
  Gamepad2, Headphones, Mic2, PenTool, Brush, Scissors, Pencil,
  Binary, Database, Cpu, TrendingUp, Wallet, CreditCard,
  MessageCircle, Share2, HeartHandshake, Languages, Globe, Search,
  Stethoscope, Syringe, Thermometer, Laptop, Keyboard, MousePointer2,
  Gift, ShoppingBag, Utensils, Pizza, Wine, GlassWater,
  Mail, Phone, MapPin, Navigation, Map, Compass
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface IconOption {
  name: string;
  label: string;
  component: LucideIcon;
  category: string;
}

export const CATEGORY_MAP = [
  { name: 'Health', icon: Heart, color: '#ef4444' },
  { name: 'Mind', icon: Brain, color: '#a855f7' },
  { name: 'Work', icon: Briefcase, color: '#3b82f6' },
  { name: 'Wealth', icon: DollarSign, color: '#10b981' },
  { name: 'Social', icon: Users, color: '#f59e0b' },
  { name: 'Learning', icon: GraduationCap, color: '#06b6d4' },
  { name: 'Hobby', icon: Palette, color: '#ec4899' },
];

export const HABIT_CATEGORIES = CATEGORY_MAP.map(c => c.name);

export const ICON_LIBRARY: IconOption[] = [
  // Health & Fitness
  { name: 'Heart', label: 'Heart', component: Heart, category: 'Health' },
  { name: 'Activity', label: 'Activity', component: Activity, category: 'Health' },
  { name: 'Dumbbell', label: 'Workout', component: Dumbbell, category: 'Health' },
  { name: 'Apple', label: 'Diet', component: Apple, category: 'Health' },
  { name: 'Droplets', label: 'Water', component: Droplets, category: 'Health' },
  { name: 'Bike', label: 'Cycling', component: Bike, category: 'Health' },
  { name: 'Stethoscope', label: 'Medical', component: Stethoscope, category: 'Health' },
  { name: 'Syringe', label: 'Health', component: Syringe, category: 'Health' },
  { name: 'Thermometer', label: 'Fever', component: Thermometer, category: 'Health' },
  { name: 'Flame', label: 'Burn', component: Flame, category: 'Health' },

  // Mind & Meditation
  { name: 'Brain', label: 'Mind', component: Brain, category: 'Mind' },
  { name: 'Moon', label: 'Sleep', component: Moon, category: 'Mind' },
  { name: 'Sparkles', label: 'Meditation', component: Sparkles, category: 'Mind' },
  { name: 'Smile', label: 'Mood', component: Smile, category: 'Mind' },
  { name: 'Sun', label: 'Morning', component: Sun, category: 'Mind' },
  { name: 'Waves', label: 'Calm', component: Waves, category: 'Mind' },
  { name: 'Wind', label: 'Breathe', component: Wind, category: 'Mind' },
  { name: 'Mountain', label: 'Peace', component: Mountain, category: 'Mind' },
  { name: 'Trees', label: 'Nature', component: Trees, category: 'Mind' },
  { name: 'Flower2', label: 'Zen', component: Flower2, category: 'Mind' },
  { name: 'Star', label: 'Dream', component: Star, category: 'Mind' },
  { name: 'Zap', label: 'Energy', component: Zap, category: 'Mind' },
  { name: 'Pencil', label: 'Journal', component: Pencil, category: 'Mind' },

  // Work & Productivity
  { name: 'Briefcase', label: 'Work', component: Briefcase, category: 'Work' },
  { name: 'Code', label: 'Coding', component: Code, category: 'Work' },
  { name: 'Target', label: 'Focus', component: Target, category: 'Work' },
  { name: 'CheckSquare', label: 'Tasks', component: CheckSquare, category: 'Work' },
  { name: 'Clipboard', label: 'Plan', component: Clipboard, category: 'Work' },
  { name: 'Timer', label: 'Timer', component: Timer, category: 'Work' },
  { name: 'Laptop', label: 'Remote', component: Laptop, category: 'Work' },
  { name: 'Keyboard', label: 'Typing', component: Keyboard, category: 'Work' },
  { name: 'Binary', label: 'Data', component: Binary, category: 'Work' },
  { name: 'Database', label: 'Storage', component: Database, category: 'Work' },
  { name: 'Cpu', label: 'System', component: Cpu, category: 'Work' },
  { name: 'MousePointer2', label: 'Design', component: MousePointer2, category: 'Work' },

  // Wealth & Finance
  { name: 'DollarSign', label: 'Money', component: DollarSign, category: 'Wealth' },
  { name: 'Coins', label: 'Savings', component: Coins, category: 'Wealth' },
  { name: 'Shield', label: 'Security', component: Shield, category: 'Wealth' },
  { name: 'TrendingUp', label: 'Growth', component: TrendingUp, category: 'Wealth' },
  { name: 'Wallet', label: 'Wallet', component: Wallet, category: 'Wealth' },
  { name: 'CreditCard', label: 'Spending', component: CreditCard, category: 'Wealth' },

  // Social & Family
  { name: 'Users', label: 'Social', component: Users, category: 'Social' },
  { name: 'UserPlus', label: 'Family', component: UserPlus, category: 'Social' },
  { name: 'Coffee', label: 'Meeting', component: Coffee, category: 'Social' },
  { name: 'MessageCircle', label: 'Chat', component: MessageCircle, category: 'Social' },
  { name: 'Share2', label: 'Network', component: Share2, category: 'Social' },
  { name: 'HeartHandshake', label: 'Support', component: HeartHandshake, category: 'Social' },
  { name: 'Gift', label: 'Giving', component: Gift, category: 'Social' },

  // Learning & Skills
  { name: 'GraduationCap', label: 'Education', component: GraduationCap, category: 'Learning' },
  { name: 'BookOpen', label: 'Reading', component: BookOpen, category: 'Learning' },
  { name: 'Lightbulb', label: 'Skill', component: Lightbulb, category: 'Learning' },
  { name: 'Languages', label: 'Lang', component: Languages, category: 'Learning' },
  { name: 'Globe', label: 'World', component: Globe, category: 'Learning' },
  { name: 'Search', label: 'Research', component: Search, category: 'Learning' },
  { name: 'Compass', label: 'Guide', component: Compass, category: 'Learning' },

  // Hobbies & Creativity
  { name: 'Music', label: 'Music', component: Music, category: 'Hobby' },
  { name: 'Palette', label: 'Art', component: Palette, category: 'Hobby' },
  { name: 'Camera', label: 'Photo', component: Camera, category: 'Hobby' },
  { name: 'Trophy', label: 'Gaming', component: Trophy, category: 'Hobby' },
  { name: 'Gamepad2', label: 'Play', component: Gamepad2, category: 'Hobby' },
  { name: 'Headphones', label: 'Audio', component: Headphones, category: 'Hobby' },
  { name: 'Mic2', label: 'Voice', component: Mic2, category: 'Hobby' },
  { name: 'PenTool', label: 'Draw', component: PenTool, category: 'Hobby' },
  { name: 'Brush', label: 'Paint', component: Brush, category: 'Hobby' },
  { name: 'Scissors', label: 'Craft', component: Scissors, category: 'Hobby' },
  { name: 'Plane', label: 'Travel', component: Plane, category: 'Hobby' },
  { name: 'MapPin', label: 'Place', component: MapPin, category: 'Hobby' },
  { name: 'ShoppingBag', label: 'Shop', component: ShoppingBag, category: 'Hobby' },
  { name: 'Utensils', label: 'Eat', component: Utensils, category: 'Hobby' },
  { name: 'Pizza', label: 'Pizza', component: Pizza, category: 'Hobby' },
  { name: 'Wine', label: 'Drink', component: Wine, category: 'Hobby' },
  { name: 'GlassWater', label: 'Bar', component: GlassWater, category: 'Hobby' },
];

export const ICON_CATEGORIES = [...new Set(ICON_LIBRARY.map(i => i.category))];

export function getIconComponent(name: string): LucideIcon | null {
  const found = ICON_LIBRARY.find(i => i.name === name);
  return found ? found.component : null;
}

export function renderIcon(name: string, props?: { size?: number; className?: string; style?: React.CSSProperties }) {
  const IconComp = getIconComponent(name);
  if (!IconComp) return null;
  return IconComp(props || {});
}