import { Cloud, Wind, Droplets } from "lucide-react";

export default function WeatherWidget() {
  return (
    <div className="bg-white border rounded p-4 shadow-sm space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="text-sm font-bold text-ink">Chhindwara</h4>
          <p className="text-[11px] text-gray-lt">Partly Cloudy</p>
        </div>
        <span className="text-3xl">⛅</span>
      </div>
      
      <div className="flex items-baseline gap-1">
        <span className="font-playfair text-4xl font-black text-ink">28</span>
        <span className="text-xl font-bold text-gray-lt">°C</span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-lt/20">
        <div className="flex flex-col items-center gap-1">
          <Wind size={14} className="text-gray-lt" />
          <span className="text-[10px] font-bold text-ink">12 km/h</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Droplets size={14} className="text-gray-lt" />
          <span className="text-[10px] font-bold text-ink">45%</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Cloud size={14} className="text-gray-lt" />
          <span className="text-[10px] font-bold text-ink">10%</span>
        </div>
      </div>
    </div>
  );
}
