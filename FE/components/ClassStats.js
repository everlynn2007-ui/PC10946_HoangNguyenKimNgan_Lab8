"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { callApi } from "@/lib/api";

const images = {
  Warrior: "/images/chi-so.jpg",
  Mage: "/images/lau-dai.jpg",
  Archer: "/images/leafy.jpg",
};

const descriptions = {
  Warrior: "Chiến binh cận chiến, nhiều HP và phòng thủ vững.",
  Mage: "Pháp sư công cao, HP thấp, hợp đánh nhanh.",
  Archer: "Xạ thủ cân bằng, linh hoạt và tăng trưởng đều.",
};

export default function ClassStats() {
  const [classes, setClasses] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const data = await callApi("/api/classes");
      setClasses(data || []);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu công khai sau khi component mount
    load();
  }, [load]);

  if (status === "loading") return <p>Đang tải chỉ số lớp…</p>;
  if (status === "error") {
    return (
      <div>
        <p className="message message-error">Chưa tải được chỉ số lớp, hãy thử lại sau.</p>
        <button className="button button-secondary" onClick={load}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="grid">
      {classes.map((item) => (
        <article className="card" key={item.id}>
          <div className="media-frame">
            <Image
              src={images[item.name] || "/images/leafy.jpg"}
              alt={`Minh họa lớp ${item.name}`}
              fill
              sizes="(max-width: 960px) 100vw, 33vw"
            />
          </div>
          <h3>{item.name}</h3>
          <p>{descriptions[item.name] || "Lớp nhân vật trong Pet Adventure."}</p>
          <p>
            Cấp 1: HP {item.baseHp}, Công {item.baseAttack}, Thủ {item.baseDefense}.
            <br />
            Mỗi cấp: +{item.hpPerLevel} HP, +{item.attackPerLevel} Công, +{item.defensePerLevel} Thủ.
          </p>
        </article>
      ))}
    </div>
  );
}
