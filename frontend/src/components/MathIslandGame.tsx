"use client";

import React, { useState, useEffect } from "react";
import { audioEngine } from "@/lib/audioEngine";
import { getResourcesForWorld } from "@/lib/learningResources";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface MathIslandGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

type Stage = "m01_intro" | "m02_count" | "m03_compare" | "m04_pattern" | "m05_treasure";

export default function MathIslandGame({ onBack, onAwardStars }: MathIslandGameProps) {
  const [stage, setStage] = useState<Stage>("m01_intro");
  const [countedShells, setCountedShells] = useState<number[]>([]);
  const [hintText, setHintText] = useState<string>("");
  const [wrongMsg, setWrongMsg] = useState<string>("");
  const [starsClaimed, setStarsClaimed] = useState<boolean>(false);
  const [seed, setSeed] = useState<number>(0);

  // Dynamic round configs so replaying feels fresh!
  const shellTarget = 3 + (seed % 3); // 3, 4, or 5 shells
  const shellChoices = [shellTarget - 1, shellTarget, shellTarget + 1];
  const leftStarfish = seed % 2 === 0 ? 2 : 5;
  const rightStarfish = seed % 2 === 0 ? 4 : 3;
  const heavierSide: "left" | "right" = leftStarfish > rightStarfish ? "left" : "right";
  const patternAnswer: "shell" | "starfish" = seed % 2 === 0 ? "starfish" : "shell";
  const patternItems: ("shell" | "starfish")[] =
    seed % 2 === 0
      ? ["shell", "starfish", "shell", "starfish", "shell"]
      : ["starfish", "shell", "starfish", "shell", "starfish"];

  const mathResources = getResourcesForWorld("dao-toan-hoc").slice(0, 3);

  useEffect(() => {
    if (stage === "m01_intro") {
      audioEngine.speak("Chào mừng bé đến với Đảo toán học! Qua 3 vòng để mở rương kho báu nhé!");
    } else if (stage === "m02_count") {
      audioEngine.speak("Vòng 1: Có mấy vỏ sò? Bé hãy chạm vào từng vỏ sò để đếm, rồi chọn số bên dưới nhé!");
    } else if (stage === "m03_compare") {
      audioEngine.speak("Vòng 2: Bên nào nhiều hơn? Bé hãy chạm vào giỏ có nhiều sao biển hơn nhé!");
    } else if (stage === "m04_pattern") {
      audioEngine.speak("Vòng 3: Tiếp theo là gì? Bé hãy nhìn dãy hình lặp lại, rồi chạm hình còn thiếu nhé!");
    } else if (stage === "m05_treasure") {
      audioEngine.playCelebrate();
      audioEngine.speak("Hoan hô! Bé đã tìm thấy kho báu và nhận được 3 ngôi sao lấp lánh!");
    }
  }, [stage]);

  const handleShellTap = (idx: number) => {
    if (countedShells.includes(idx)) return;
    const next = [...countedShells, idx];
    setCountedShells(next);
    setWrongMsg("");
    audioEngine.playTap();
    const countWords = ["Một!", "Hai!", "Ba!", "Bốn!"];
    audioEngine.speak(countWords[next.length - 1] || `${next.length}`);
  };

  const handleCountAnswer = (num: number) => {
    if (countedShells.length < shellTarget) {
      setWrongMsg(`Bé hãy chạm đủ vào ${shellTarget} vỏ sò trước nhé!`);
      audioEngine.playEncourage();
      audioEngine.speak("Bé hãy chạm đủ vào từng vỏ sò trước rồi chọn số nhé!");
      return;
    }
    if (num === shellTarget) {
      audioEngine.playCorrect();
      setHintText("");
      setWrongMsg("");
      setStage("m03_compare");
    } else {
      audioEngine.playEncourage();
      setWrongMsg(`Chưa đúng rồi, mình đếm lại ${shellTarget} vỏ sò nha!`);
    }
  };

  const handleCompareAnswer = (side: "left" | "right") => {
    if (side === heavierSide) {
      audioEngine.playCorrect();
      setHintText("");
      setWrongMsg("");
      setStage("m04_pattern");
    } else {
      audioEngine.playEncourage();
      setWrongMsg("Chưa phải giỏ nhiều hơn rồi, bé nhìn kỹ lại nhé!");
      audioEngine.speak("Bé thử đếm số sao biển ở mỗi giỏ xem bên nào nhiều hơn nha!");
    }
  };

  const handlePatternAnswer = (choice: "shell" | "starfish") => {
    if (choice === patternAnswer) {
      audioEngine.playCorrect();
      setHintText("");
      setWrongMsg("");
      setStage("m05_treasure");
    } else {
      audioEngine.playEncourage();
      setWrongMsg("Nhìn kỹ quy luật xen kẽ rồi chọn hình tiếp theo nhé!");
      audioEngine.speak("Bé nhìn kỹ lại thứ tự: vỏ sò, sao biển, vỏ sò, rồi đến gì nhỉ?");
    }
  };

  const showHint = () => {
    audioEngine.playTap();
    if (stage === "m02_count") {
      const msg = "Chạm vào từng vỏ sò cho đến khi số đếm lên 3, rồi bấm số 3.";
      setHintText(msg);
      audioEngine.speak(msg);
    } else if (stage === "m03_compare") {
      const msg = "Giỏ bên phải có 4 sao biển, nhiều hơn giỏ bên trái có 2 sao biển.";
      setHintText(msg);
      audioEngine.speak("Bé thử đếm số sao biển ở mỗi giỏ xem bên nào nhiều hơn nha!");
    } else if (stage === "m04_pattern") {
      const msg = "Hình lặp lại xen kẽ: Vỏ sò rồi đến Sao biển.";
      setHintText(msg);
      audioEngine.speak("Chính xác! Quy luật là vỏ sò rồi đến sao biển!");
    }
  };

  const resetGame = () => {
    setCountedShells([]);
    setHintText("");
    setWrongMsg("");
    setStarsClaimed(false);
    setSeed((s) => s + 1);
    setStage("m02_count");
  };

  const roundBadge =
    stage === "m02_count"
      ? "Vòng 1 / 3"
      : stage === "m03_compare"
        ? "Vòng 2 / 3"
        : stage === "m04_pattern"
          ? "Vòng 3 / 3"
          : null;

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        padding: "12px 16px",
        background: "#fcfbfe",
        overflow: "hidden",
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flexShrink: 0,
        }}
      >
        <button
          onClick={onBack}
          className="bvh-btn-surface"
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "16px",
            border: "1px solid #ebe2f8",
            fontSize: "16px",
            fontWeight: 800,
            color: "#25183d",
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2
            style={{
              margin: 0,
              fontSize: "clamp(1.05rem, 2.2vw, 1.45rem)",
              fontWeight: 800,
              color: "#25183d",
              lineHeight: 1.2,
            }}
          >
            Đảo toán học
          </h2>
        </div>

        {roundBadge && (
          <div
            style={{
              background: "#f3edff",
              border: "1px solid #ebe2f8",
              borderRadius: "16px",
              height: "42px",
              padding: "0 14px",
              display: "flex",
              alignItems: "center",
              fontWeight: 800,
              fontSize: "14px",
              color: "#25183d",
            }}
          >
            {roundBadge}
          </div>
        )}

        {roundBadge && (
          <button
            onClick={showHint}
            style={{
              background: "#ffffff",
              border: "1px solid #ebe2f8",
              borderRadius: "16px",
              height: "42px",
              padding: "0 14px",
              fontWeight: 800,
              fontSize: "14px",
              color: "#25183d",
              cursor: "pointer",
              boxShadow: "0 2px 3px rgba(83,49,120,0.1)",
            }}
          >
            Gợi ý
          </button>
        )}
      </div>

      {/* M01 · Bản đồ kho báu */}
      {stage === "m01_intro" && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#f3edff",
            border: "1px solid #ebe2f8",
            borderRadius: "22px",
            display: "flex",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              flex: 1,
              padding: "20px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#6336bf", letterSpacing: "0.04em" }}>
              ✦ NHIỆM VỤ MỚI
            </span>
            <h1 style={{ margin: 0, fontSize: "clamp(1.5rem, 3.2vw, 2.2rem)", fontWeight: 800, color: "#25183d" }}>
              Săn kho báu
            </h1>
            <p style={{ margin: 0, fontSize: "clamp(0.88rem, 1.5vw, 1.05rem)", fontWeight: 700, color: "#60546f" }}>
              Qua 3 vòng để mở rương: đếm, so sánh và tìm quy luật.
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "6px" }}>
              <button
                onClick={() => {
                  audioEngine.playTap();
                  setStage("m02_count");
                }}
                className="bvh-btn-primary"
                style={{
                  height: "46px",
                  padding: "0 22px",
                  borderRadius: "16px",
                  fontSize: "15px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Bắt đầu →
              </button>
            </div>
            {/* Linked Math Drive Resources */}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
              {mathResources.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#6336bf",
                    background: "#ffffff",
                    border: "1px solid #ebe2f8",
                    borderRadius: "999px",
                    padding: "3px 10px",
                    textDecoration: "none",
                  }}
                >
                  📚 {res.title}
                </a>
              ))}
            </div>
          </div>
          <div
            style={{
              width: "42%",
              maxWidth: "380px",
              position: "relative",
              background: "#f3edff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={`${BASE_PATH}/figma/dao-tho-may.png`}
              alt="Thỏ Mây trên đảo toán học"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </div>
      )}

      {/* M02 · Đếm vỏ sò (Vòng 1 / 3) */}
      {stage === "m02_count" && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#f3edff",
            border: "1px solid #ebe2f8",
            borderRadius: "22px",
            padding: "12px",
            display: "flex",
            gap: "12px",
            overflow: "hidden",
          }}
        >
          {/* Left instruction */}
          <div
            style={{
              width: "210px",
              flexShrink: 0,
              background: "#ffffff",
              border: "1px solid #ebe2f8",
              borderRadius: "18px",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#6336bf" }}>01 · ĐẾM</span>
            <h3 style={{ margin: 0, fontSize: "21px", fontWeight: 800, color: "#25183d", lineHeight: 1.2 }}>
              Có mấy vỏ sò?
            </h3>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#60546f" }}>
              Chạm từng vỏ sò, rồi chọn số bên dưới.
            </p>
            <div
              style={{
                background: "#f3edff",
                border: "1px solid #ebe2f8",
                borderRadius: "12px",
                padding: "8px 10px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginTop: "4px",
              }}
            >
              <span style={{ fontSize: "24px", fontWeight: 800, color: "#6336bf" }}>{countedShells.length}</span>
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#25183d" }}>đã đếm / {shellTarget}</span>
            </div>
            {(hintText || wrongMsg) && (
              <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: wrongMsg ? "#c0392b" : "#175e4c" }}>
                {wrongMsg || hintText}
              </p>
            )}
          </div>

          {/* Right playground */}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
            <div
              style={{
                flex: 1,
                background: "#ffffff",
                border: "1px solid #ebe2f8",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "14px",
                flexWrap: "wrap",
                padding: "10px",
                boxShadow: "0 3px 9px rgba(83,49,120,0.08)",
              }}
            >
              {Array.from({ length: shellTarget }, (_, idx) => idx).map((idx) => {
                const isCounted = countedShells.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => handleShellTap(idx)}
                    style={{
                      background: isCounted ? "#dff0d7" : "#fcfbfe",
                      border: isCounted ? "2px solid #175e4c" : "2px dashed #cdddce",
                      borderRadius: "18px",
                      padding: "10px",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                      transform: isCounted ? "scale(1.04)" : "scale(1)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <img
                      src={`${BASE_PATH}/figma/vo-so.png`}
                      alt={`Vỏ sò ${idx + 1}`}
                      style={{ width: "clamp(48px, 7vw, 78px)", height: "clamp(48px, 7vw, 78px)", objectFit: "contain" }}
                    />
                    <span style={{ fontSize: "12px", fontWeight: 800, color: isCounted ? "#175e4c" : "#60546f" }}>
                      {isCounted ? `✓ ${countedShells.indexOf(idx) + 1}` : "Chạm đếm"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Number choices */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", height: "64px", flexShrink: 0 }}>
              {shellChoices.map((num) => (
                <button
                  key={num}
                  onClick={() => handleCountAnswer(num)}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #ebe2f8",
                    borderRadius: "16px",
                    fontSize: "26px",
                    fontWeight: 800,
                    color: "#25183d",
                    cursor: "pointer",
                    boxShadow: "0 3px 0 rgba(83,49,120,0.12)",
                  }}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* M03 · So sánh hai nhóm (Vòng 2 / 3) */}
      {stage === "m03_compare" && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#f3edff",
            border: "1px solid #ebe2f8",
            borderRadius: "22px",
            padding: "12px",
            display: "flex",
            gap: "12px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "210px",
              flexShrink: 0,
              background: "#ffffff",
              border: "1px solid #ebe2f8",
              borderRadius: "18px",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#6336bf" }}>02 · SO SÁNH</span>
            <h3 style={{ margin: 0, fontSize: "21px", fontWeight: 800, color: "#25183d", lineHeight: 1.2 }}>
              Bên nào nhiều hơn?
            </h3>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#60546f" }}>
              Chạm vào giỏ có nhiều sao biển hơn.
            </p>
            {(hintText || wrongMsg) && (
              <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: wrongMsg ? "#c0392b" : "#175e4c" }}>
                {wrongMsg || hintText}
              </p>
            )}
          </div>

          <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", minWidth: 0 }}>
            {/* Left Basket */}
            <button
              onClick={() => handleCompareAnswer("left")}
              style={{
                background: "#ffffff",
                border: "2px solid #ebe2f8",
                borderRadius: "20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "12px",
                cursor: "pointer",
                boxShadow: "0 3px 9px rgba(83,49,120,0.1)",
              }}
            >
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
                {Array.from({ length: leftStarfish }, (_, i) => i).map((i) => (
                  <img
                    key={i}
                    src={`${BASE_PATH}/figma/sao-bien.png`}
                    alt="Sao biển"
                    style={{ width: "clamp(42px, 5.5vw, 60px)", height: "clamp(42px, 5.5vw, 60px)", objectFit: "contain" }}
                  />
                ))}
              </div>
              <span style={{ fontSize: "15px", fontWeight: 800, color: "#25183d" }}>Giỏ bên trái</span>
            </button>

            {/* Right Basket */}
            <button
              onClick={() => handleCompareAnswer("right")}
              style={{
                background: "#ffffff",
                border: "2px solid #ebe2f8",
                borderRadius: "20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "12px",
                cursor: "pointer",
                boxShadow: "0 3px 9px rgba(83,49,120,0.1)",
              }}
            >
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
                {Array.from({ length: rightStarfish }, (_, i) => i).map((i) => (
                  <img
                    key={i}
                    src={`${BASE_PATH}/figma/sao-bien.png`}
                    alt="Sao biển"
                    style={{ width: "clamp(42px, 5.5vw, 60px)", height: "clamp(42px, 5.5vw, 60px)", objectFit: "contain" }}
                  />
                ))}
              </div>
              <span style={{ fontSize: "15px", fontWeight: 800, color: "#25183d" }}>Giỏ bên phải</span>
            </button>
          </div>
        </div>
      )}

      {/* M04 · Tìm quy luật (Vòng 3 / 3) */}
      {stage === "m04_pattern" && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#f3edff",
            border: "1px solid #ebe2f8",
            borderRadius: "22px",
            padding: "12px",
            display: "flex",
            gap: "12px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "210px",
              flexShrink: 0,
              background: "#ffffff",
              border: "1px solid #ebe2f8",
              borderRadius: "18px",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#6336bf" }}>03 · QUY LUẬT</span>
            <h3 style={{ margin: 0, fontSize: "21px", fontWeight: 800, color: "#25183d", lineHeight: 1.2 }}>
              Tiếp theo là gì?
            </h3>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#60546f" }}>
              Nhìn hình lặp lại, rồi chạm hình còn thiếu.
            </p>
            {(hintText || wrongMsg) && (
              <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: wrongMsg ? "#c0392b" : "#175e4c" }}>
                {wrongMsg || hintText}
              </p>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
            <div
              style={{
                flex: 1,
                background: "#ffffff",
                border: "1px solid #ebe2f8",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "10px",
                boxShadow: "0 3px 9px rgba(83,49,120,0.08)",
              }}
            >
              {patternItems.map((item, idx) => (
                <img
                  key={idx}
                  src={`${BASE_PATH}/figma/${item === "shell" ? "vo-so.png" : "sao-bien.png"}`}
                  alt={item}
                  style={{ width: "clamp(42px, 5.5vw, 62px)", height: "clamp(42px, 5.5vw, 62px)", objectFit: "contain" }}
                />
              ))}
              <div
                style={{
                  width: "clamp(46px, 6vw, 64px)",
                  height: "clamp(46px, 6vw, 64px)",
                  borderRadius: "14px",
                  border: "2px dashed #6336bf",
                  background: "#f3edff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  fontWeight: 800,
                  color: "#6336bf",
                }}
              >
                ?
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", height: "72px", flexShrink: 0 }}>
              <button
                onClick={() => handlePatternAnswer("shell")}
                style={{
                  background: "#ffffff",
                  border: "1px solid #ebe2f8",
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  cursor: "pointer",
                  fontWeight: 800,
                  fontSize: "16px",
                  color: "#25183d",
                  boxShadow: "0 3px 0 rgba(83,49,120,0.12)",
                }}
              >
                <img src={`${BASE_PATH}/figma/vo-so.png`} alt="Vỏ sò" style={{ width: "42px", height: "42px", objectFit: "contain" }} />
                Vỏ sò
              </button>
              <button
                onClick={() => handlePatternAnswer("starfish")}
                style={{
                  background: "#ffffff",
                  border: "1px solid #ebe2f8",
                  borderRadius: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  cursor: "pointer",
                  fontWeight: 800,
                  fontSize: "16px",
                  color: "#25183d",
                  boxShadow: "0 3px 0 rgba(83,49,120,0.12)",
                }}
              >
                <img src={`${BASE_PATH}/figma/sao-bien.png`} alt="Sao biển" style={{ width: "42px", height: "42px", objectFit: "contain" }} />
                Sao biển
              </button>
            </div>
          </div>
        </div>
      )}

      {/* M05 · Mở rương và nhận sao */}
      {stage === "m05_treasure" && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#fff2cc",
            border: "1px solid #ebe2f8",
            borderRadius: "22px",
            padding: "16px",
            display: "flex",
            gap: "16px",
            alignItems: "center",
            overflow: "hidden",
          }}
        >
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px", padding: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#25183d" }}>★ 3 VÒNG HOÀN THÀNH</span>
            <h1 style={{ margin: 0, fontSize: "clamp(1.4rem, 3vw, 2.1rem)", fontWeight: 800, color: "#25183d" }}>
              Bé tìm thấy kho báu!
            </h1>
            <p style={{ margin: 0, fontSize: "clamp(0.88rem, 1.5vw, 1.05rem)", fontWeight: 700, color: "#25183d" }}>
              Bé đã đếm, so sánh và tìm quy luật.
            </p>
            <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
              <button
                onClick={() => {
                  if (!starsClaimed) {
                    setStarsClaimed(true);
                    onAwardStars(3);
                  }
                  onBack();
                }}
                className="bvh-btn-primary"
                style={{
                  height: "46px",
                  padding: "0 20px",
                  borderRadius: "16px",
                  fontSize: "15px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {starsClaimed ? "Đã nhận 3 sao ✓" : "Nhận 3 sao →"}
              </button>
              <button
                onClick={resetGame}
                className="bvh-btn-surface"
                style={{
                  height: "46px",
                  padding: "0 18px",
                  borderRadius: "16px",
                  fontSize: "15px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Chơi lại
              </button>
            </div>
          </div>

          <div
            style={{
              width: "240px",
              height: "100%",
              background: "#ffffff",
              border: "1px solid #ebe2f8",
              borderRadius: "20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              padding: "10px",
              flexShrink: 0,
            }}
          >
            <img
              src={`${BASE_PATH}/figma/ruong-sao-mo.png`}
              alt="Rương kho báu mở"
              style={{ width: "clamp(100px, 14vw, 160px)", height: "clamp(100px, 14vw, 160px)", objectFit: "contain" }}
            />
            <span style={{ fontSize: "22px", fontWeight: 800, color: "#25183d", letterSpacing: "4px" }}>★ ★ ★</span>
          </div>
        </div>
      )}
    </div>
  );
}
