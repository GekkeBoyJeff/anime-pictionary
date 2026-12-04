/*
 * HintIcon — a clean line drawing of a hint's object.
 *
 * For object hints ("Een volleybal", "Een typemachine") the reference is not
 * a photo but the simplest way to draw the thing: that is exactly what a
 * player under a 60-second timer needs. The English search link next to it
 * shows the anime's own version for anyone who wants detail.
 *
 * Icons are imported one by one (not `import * as`) so the bundle only
 * carries the ~120 that the hint data uses. When you add an icon name to
 * src/data/drawable-tags.js or src/data/custom-hints.js, register it here;
 * the unit tests fail until you do.
 */

import {
    Apple, Axe, Baby, Backpack, Banana, Bandage, Bird, Bomb, BookOpen, Bot, Box, BrickWall,
    Building2, CakeSlice, Camera, Candy, Car, Castle, Cat, ChefHat, Circle, CloudRain, Clover,
    Coffee, Cog, Coins, Cross, Crosshair, Crown, Dice5, Dog, Drama, Drill, Droplet, Dumbbell, Ear,
    Eye, Feather, Fish, Flag, Flame, FlaskConical, Flower2, Gamepad2, Gauge, Gem, Ghost, Glasses,
    Grid3x3, Guitar, Hand, HandFist, HardHat, Hash, Headphones, Hexagon, Hourglass, House, Key,
    Keyboard, Landmark, Laptop, Leaf, Lightbulb, Link, Lock, Mail, Map, Medal, Mic, Microwave, Moon,
    Motorbike, Music, PenLine, Pencil, PersonStanding, Phone, Piano, Plane, Presentation, Rabbit,
    Ribbon, Rocket, Sailboat, ScrollText, Search, Shield, Shirt, ShoppingBag, Skull, Smartphone,
    Smile, Snowflake, Soup, Spade, Sparkles, Star, Stethoscope, Sun, Sword, Swords, Target,
    Telescope, Tent, TrainFront, TreePine, Triangle, Trophy, Type, Umbrella, UtensilsCrossed,
    VenetianMask, Volleyball, WandSparkles, Waves, Wheat, Wine, Zap,
} from "lucide-react";
import { cn } from "../../lib/cn.js";

export const HINT_ICONS = {
    Apple, Axe, Baby, Backpack, Banana, Bandage, Bird, Bomb, BookOpen, Bot, Box, BrickWall,
    Building2, CakeSlice, Camera, Candy, Car, Castle, Cat, ChefHat, Circle, CloudRain, Clover,
    Coffee, Cog, Coins, Cross, Crosshair, Crown, Dice5, Dog, Drama, Drill, Droplet, Dumbbell, Ear,
    Eye, Feather, Fish, Flag, Flame, FlaskConical, Flower2, Gamepad2, Gauge, Gem, Ghost, Glasses,
    Grid3x3, Guitar, Hand, HandFist, HardHat, Hash, Headphones, Hexagon, Hourglass, House, Key,
    Keyboard, Landmark, Laptop, Leaf, Lightbulb, Link, Lock, Mail, Map, Medal, Mic, Microwave, Moon,
    Motorbike, Music, PenLine, Pencil, PersonStanding, Phone, Piano, Plane, Presentation, Rabbit,
    Ribbon, Rocket, Sailboat, ScrollText, Search, Shield, Shirt, ShoppingBag, Skull, Smartphone,
    Smile, Snowflake, Soup, Spade, Sparkles, Star, Stethoscope, Sun, Sword, Swords, Target,
    Telescope, Tent, TrainFront, TreePine, Triangle, Trophy, Type, Umbrella, UtensilsCrossed,
    VenetianMask, Volleyball, WandSparkles, Waves, Wheat, Wine, Zap,
};

export const HintIcon = ({ name, label, className }) => {
    const Icon = HINT_ICONS[name] ?? Pencil;
    return (
        <div
            role="img"
            aria-label={`Zo teken je het: ${label}`}
            className={cn(
                "flex aspect-3/4 items-center justify-center rounded-md border border-sumi/15 bg-washi",
                className
            )}
        >
            <Icon aria-hidden strokeWidth={1.5} className="h-1/2 w-1/2 text-sumi" />
        </div>
    );
};
