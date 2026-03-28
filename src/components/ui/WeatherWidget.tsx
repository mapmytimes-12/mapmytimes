import { Cloud, Wind, Droplets } from "lucide-react";

export default function WeatherWidget() {
  return (
    <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded p-4 shadow-sm space-y-4 transition-colors duration-300">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="text-sm font-bold text-ink dark:text-white">Chhindwara</h4>
          <p className="text-[11px] text-gray-lt dark:text-white/40">Partly Cloudy</p>
        </div>
        <span className="text-3xl">⛅</span>
      </div>
      
      <div className="flex items-baseline gap-1">
        <span className="font-playfair text-4xl font-black text-ink dark:text-white">28</span>
        <span className="text-xl font-bold text-gray-lt dark:text-white/40">°C</span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-lt/20 dark:border-white/10">
        <div className="flex flex-col items-center gap-1">
          <Wind size={14} className="text-gray-lt dark:text-white/40" />
          <span className="text-[10px] font-bold text-ink dark:text-white">12 km/h</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Droplets size={14} className="text-gray-lt dark:text-white/40" />
          <span className="text-[10px] font-bold text-ink dark:text-white">45%</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Cloud size={14} className="text-gray-lt dark:text-white/40" />
          <span className="text-[10px] font-bold text-ink dark:text-white">10%</span>
        </div>
      </div>
    </div>
  );
}
