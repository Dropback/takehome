"use client";

import PlayerSelect from "@takehome/ui/PlayerSelect";
import styles from "./page.module.css";
import { useState } from "react";
import PlayerStatistics from "@takehome/ui/PlayerStatistics";
import PlayerDataVisualization from "@takehome/ui/PlayerDataVisualization";

export default function Home() {
  const [firstPlayerSelection, setFirstPlayerSelection] = useState<string | null>(null)
  const [secondPlayerSelection, setSecondPlayerSelection] = useState<string | null>(null)

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Player Comparison</h1>
        <p>Compare stats between your favorite college athletes</p>
      </header>

      <main className={styles.main}>
        <section className={styles.selectionArea}>
          <h2>Select Players to Compare</h2>
          <div className={styles.playerSelectors}>
            {/* Player selection dropdowns or search will go here */}
            <div className={styles.playerSelector}>
              <label htmlFor="player1">Player 1</label>
              <PlayerSelect onSelect={(value) => setFirstPlayerSelection(value)}/>
            </div>

            <div className={styles.playerSelector}>
              <label htmlFor="player2">Player 2</label>
              <PlayerSelect onSelect={(value) => setSecondPlayerSelection(value)}/>
            </div>
          </div>
        </section>

        <section className={styles.comparisonArea}>
          <h2>Player Statistics Comparison</h2>
          <div className={styles.comparisonTable}>
            {firstPlayerSelection && secondPlayerSelection && (
              <PlayerStatistics playerIds={[firstPlayerSelection, secondPlayerSelection]} />
            )}
          </div>
        </section>

        <section className={styles.visualizationArea}>
          <h2>Visualizations</h2>
          <div className={styles.charts}>
            {firstPlayerSelection && secondPlayerSelection && (
              <PlayerDataVisualization
                playerIds={[firstPlayerSelection, secondPlayerSelection]}
              />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
