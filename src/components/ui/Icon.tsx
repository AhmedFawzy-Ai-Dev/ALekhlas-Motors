import {
  Search, Heart, Menu, X, ArrowRight, ArrowLeft, ArrowUpRight, Check,
  Gauge, Bike, Route, Mountain, Zap, BatteryCharging, Store, CreditCard,
  Truck, Headset, Calculator, CalendarDays, MessageCircle, ZoomIn, ZoomOut,
  Cog, Disc, Ruler, Lightbulb, Wind, BadgeCheck, ChevronDown, ChevronRight,
  SlidersHorizontal, Phone, Mail, MapPin, Plus, Minus, RotateCw, Play,
  Image as ImageIcon, Upload, Info, Star, Clock, GitCompare, Sparkles,
  ShieldCheck, Box, Loader, TriangleAlert, Layers, Maximize, Flame,
  Download, Trash2,
  type LucideIcon,
} from "lucide-react";

export const icons = {
  Search, Heart, Menu, X, ArrowRight, ArrowLeft, ArrowUpRight, Check,
  Gauge, Bike, Route, Mountain, Zap, BatteryCharging, Store, CreditCard,
  Truck, Headset, Calculator, CalendarDays, MessageCircle, ZoomIn, ZoomOut,
  Cog, Disc, Ruler, Lightbulb, Wind, BadgeCheck, ChevronDown, ChevronRight,
  SlidersHorizontal, Phone, Mail, MapPin, Plus, Minus, RotateCw, Play,
  ImageIcon, Upload, Info, Star, Clock, GitCompare, Sparkles, ShieldCheck,
  Box, Loader, TriangleAlert, Layers, Maximize, Flame,
  Download, Trash: Trash2,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

interface IconProps {
  name: IconName;
  className?: string;
  strokeWidth?: number;
  "aria-hidden"?: boolean;
}

export function Icon({ name, className, strokeWidth = 2, ...rest }: IconProps) {
  const Cmp = icons[name] ?? icons.Info;
  return <Cmp className={className} strokeWidth={strokeWidth} aria-hidden {...rest} />;
}
