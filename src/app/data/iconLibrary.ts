import React from 'react';
import {
  Heart, Activity, Dumbbell, Apple, Droplets, Flame, Moon, Sun, Shield, Timer,
  Brain, BookOpen, Lightbulb, Star, GraduationCap, PenTool, Pencil, FileText, Telescope, Glasses,
  Code, Laptop, Briefcase, Target, CheckSquare, Clipboard, Monitor, Terminal, Coffee, Clock, Bell, Hammer,
  Users, MessageCircle, Phone, Mail, Smile, Globe, Handshake,
  DollarSign, TrendingUp, PiggyBank, CreditCard, Wallet, BarChart2,
  Music, Camera, Headphones, Gamepad2, Palette, ShoppingBag, Car, Home, Scissors, Plane,
  Leaf, Mountain, Cloud, Snowflake, Wind, Waves, Flower2, Trees, Sunrise, Rainbow,
  Award, Trophy, Crown, Gem, Key, Flag, Rocket, Zap, Anchor, Compass,
  Bike, Fish, ChefHat, Salad, Sandwich, Pizza, Bed, Bath,
  Eye, Lock, Map, Gift, Sparkles, Cpu, Layers, Navigation
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface IconOption {
  name: string;
  label: string;
  component: LucideIcon;
  category: string;
}

export const ICON_LIBRARY: IconOption[] = [
  // Health & Fitness
  { name: 'Heart', label: 'Heart', component: Heart, category: 'Health' },
  { name: 'Activity', label: 'Activity', component: Activity, category: 'Health' },
  { name: 'Dumbbell', label: 'Dumbbell', component: Dumbbell, category: 'Health' },
  { name: 'Apple', label: 'Apple', component: Apple, category: 'Health' },
  { name: 'Droplets', label: 'Water', component: Droplets, category: 'Health' },
  { name: 'Flame', label: 'Flame', component: Flame, category: 'Health' },
  { name: 'Moon', label: 'Sleep', component: Moon, category: 'Health' },
  { name: 'Sun', label: 'Morning', component: Sun, category: 'Health' },
  { name: 'Shield', label: 'Health', component: Shield, category: 'Health' },
  { name: 'Timer', label: 'Timer', component: Timer, category: 'Health' },
  { name: 'Bike', label: 'Cycling', component: Bike, category: 'Health' },
  { name: 'Fish', label: 'Diet', component: Fish, category: 'Health' },
  { name: 'Salad', label: 'Salad', component: Salad, category: 'Health' },
  { name: 'Bed', label: 'Rest', component: Bed, category: 'Health' },
  { name: 'Bath', label: 'Self-care', component: Bath, category: 'Health' },

  // Mind & Learning
  { name: 'Brain', label: 'Mind', component: Brain, category: 'Mind' },
  { name: 'BookOpen', label: 'Reading', component: BookOpen, category: 'Mind' },
  { name: 'Lightbulb', label: 'Ideas', component: Lightbulb, category: 'Mind' },
  { name: 'Star', label: 'Goals', component: Star, category: 'Mind' },
  { name: 'GraduationCap', label: 'Study', component: GraduationCap, category: 'Mind' },
  { name: 'PenTool', label: 'Writing', component: PenTool, category: 'Mind' },
  { name: 'Pencil', label: 'Journal', component: Pencil, category: 'Mind' },
  { name: 'FileText', label: 'Notes', component: FileText, category: 'Mind' },
  { name: 'Telescope', label: 'Explore', component: Telescope, category: 'Mind' },
  { name: 'Glasses', label: 'Focus', component: Glasses, category: 'Mind' },

  // Work & Productivity
  { name: 'Code', label: 'Coding', component: Code, category: 'Work' },
  { name: 'Laptop', label: 'Work', component: Laptop, category: 'Work' },
  { name: 'Briefcase', label: 'Business', component: Briefcase, category: 'Work' },
  { name: 'Target', label: 'Target', component: Target, category: 'Work' },
  { name: 'CheckSquare', label: 'Tasks', component: CheckSquare, category: 'Work' },
  { name: 'Clipboard', label: 'Plan', component: Clipboard, category: 'Work' },
  { name: 'Monitor', label: 'Screen', component: Monitor, category: 'Work' },
  { name: 'Terminal', label: 'Code', component: Terminal, category: 'Work' },
  { name: 'Coffee', label: 'Coffee', component: Coffee, category: 'Work' },
  { name: 'Clock', label: 'Time', component: Clock, category: 'Work' },
  { name: 'Bell', label: 'Alert', component: Bell, category: 'Work' },
  { name: 'Hammer', label: 'Build', component: Hammer, category: 'Work' },
  { name: 'Cpu', label: 'Tech', component: Cpu, category: 'Work' },
  { name: 'Layers', label: 'Layers', component: Layers, category: 'Work' },

  // Social
  { name: 'Users', label: 'People', component: Users, category: 'Social' },
  { name: 'MessageCircle', label: 'Chat', component: MessageCircle, category: 'Social' },
  { name: 'Phone', label: 'Call', component: Phone, category: 'Social' },
  { name: 'Mail', label: 'Email', component: Mail, category: 'Social' },
  { name: 'Smile', label: 'Happy', component: Smile, category: 'Social' },
  { name: 'Globe', label: 'World', component: Globe, category: 'Social' },
  { name: 'Handshake', label: 'Connect', component: Handshake, category: 'Social' },

  // Finance
  { name: 'DollarSign', label: 'Money', component: DollarSign, category: 'Finance' },
  { name: 'TrendingUp', label: 'Growth', component: TrendingUp, category: 'Finance' },
  { name: 'PiggyBank', label: 'Savings', component: PiggyBank, category: 'Finance' },
  { name: 'CreditCard', label: 'Budget', component: CreditCard, category: 'Finance' },
  { name: 'Wallet', label: 'Wallet', component: Wallet, category: 'Finance' },
  { name: 'BarChart2', label: 'Stats', component: BarChart2, category: 'Finance' },

  // Lifestyle
  { name: 'Music', label: 'Music', component: Music, category: 'Lifestyle' },
  { name: 'Camera', label: 'Photo', component: Camera, category: 'Lifestyle' },
  { name: 'Headphones', label: 'Listen', component: Headphones, category: 'Lifestyle' },
  { name: 'Gamepad2', label: 'Gaming', component: Gamepad2, category: 'Lifestyle' },
  { name: 'Palette', label: 'Art', component: Palette, category: 'Lifestyle' },
  { name: 'ShoppingBag', label: 'Shop', component: ShoppingBag, category: 'Lifestyle' },
  { name: 'Car', label: 'Drive', component: Car, category: 'Lifestyle' },
  { name: 'Home', label: 'Home', component: Home, category: 'Lifestyle' },
  { name: 'Scissors', label: 'Craft', component: Scissors, category: 'Lifestyle' },
  { name: 'Plane', label: 'Travel', component: Plane, category: 'Lifestyle' },
  { name: 'ChefHat', label: 'Cook', component: ChefHat, category: 'Lifestyle' },
  { name: 'Sandwich', label: 'Eat', component: Sandwich, category: 'Lifestyle' },
  { name: 'Pizza', label: 'Pizza', component: Pizza, category: 'Lifestyle' },

  // Nature
  { name: 'Leaf', label: 'Nature', component: Leaf, category: 'Nature' },
  { name: 'Mountain', label: 'Hike', component: Mountain, category: 'Nature' },
  { name: 'Cloud', label: 'Sky', component: Cloud, category: 'Nature' },
  { name: 'Snowflake', label: 'Snow', component: Snowflake, category: 'Nature' },
  { name: 'Wind', label: 'Air', component: Wind, category: 'Nature' },
  { name: 'Waves', label: 'Ocean', component: Waves, category: 'Nature' },
  { name: 'Flower2', label: 'Bloom', component: Flower2, category: 'Nature' },
  { name: 'Trees', label: 'Forest', component: Trees, category: 'Nature' },
  { name: 'Sunrise', label: 'Dawn', component: Sunrise, category: 'Nature' },
  { name: 'Rainbow', label: 'Rainbow', component: Rainbow, category: 'Nature' },

  // Achievement
  { name: 'Award', label: 'Award', component: Award, category: 'Achievement' },
  { name: 'Trophy', label: 'Trophy', component: Trophy, category: 'Achievement' },
  { name: 'Crown', label: 'Crown', component: Crown, category: 'Achievement' },
  { name: 'Gem', label: 'Gem', component: Gem, category: 'Achievement' },
  { name: 'Key', label: 'Unlock', component: Key, category: 'Achievement' },
  { name: 'Flag', label: 'Goal', component: Flag, category: 'Achievement' },
  { name: 'Rocket', label: 'Launch', component: Rocket, category: 'Achievement' },
  { name: 'Zap', label: 'Energy', component: Zap, category: 'Achievement' },
  { name: 'Anchor', label: 'Steady', component: Anchor, category: 'Achievement' },
  { name: 'Compass', label: 'Guide', component: Compass, category: 'Achievement' },
  { name: 'Sparkles', label: 'Magic', component: Sparkles, category: 'Achievement' },
  { name: 'Navigation', label: 'Navigate', component: Navigation, category: 'Achievement' },
  { name: 'Eye', label: 'Focus', component: Eye, category: 'Achievement' },
  { name: 'Lock', label: 'Commit', component: Lock, category: 'Achievement' },
  { name: 'Map', label: 'Journey', component: Map, category: 'Achievement' },
  { name: 'Gift', label: 'Reward', component: Gift, category: 'Achievement' },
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