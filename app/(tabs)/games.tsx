import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Dimensions } from 'react-native';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
} from 'react-native';
// Dimensions import handled above
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useAlert } from '../../template';

type GameType = 'menu' | 'scramble' | 'sudoku' | 'crossword' | 'quiz' | 'tetris';

// ---- SCRAMBLE GAME ----
const SCRAMBLE_WORDS = [
  { word: 'LEADERSHIP', hint: 'Capacite a diriger' },
  { word: 'FORMATION', hint: 'Apprentissage structure' },
  { word: 'STRATEGIE', hint: "Plan d'action" },
  { word: 'COACHING', hint: 'Accompagnement personnalise' },
  { word: 'MARKETING', hint: 'Promotion et vente' },
  { word: 'MANAGEMENT', hint: "Gestion d'equipe" },
  { word: 'AGILE', hint: 'Methodologie flexible' },
  { word: 'DIGITAL', hint: 'Numerique' },
];

function scrambleWord(word: string): string {
  const arr = word.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const result = arr.join('');
  return result === word ? scrambleWord(word) : result;
}

function ScrambleGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const { showAlert } = useAlert();

  useEffect(() => {
    setScrambled(scrambleWord(SCRAMBLE_WORDS[wordIndex].word));
    setGuess('');
    setFeedback('');
  }, [wordIndex]);

  const handleCheck = useCallback(() => {
    if (guess.toUpperCase().trim() === SCRAMBLE_WORDS[wordIndex].word) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(prev => prev + 1);
      setFeedback('Correct !');
      if (wordIndex < SCRAMBLE_WORDS.length - 1) {
        setTimeout(() => setWordIndex(prev => prev + 1), 800);
      } else {
        onWin();
        showAlert('Felicitations !', `Vous avez termine le Scramble ! Score: ${score + 1}/${SCRAMBLE_WORDS.length}`);
      }
    } else {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setFeedback('Essayez encore...');
    }
  }, [guess, wordIndex, score, onWin, showAlert]);

  return (
    <SafeAreaView edges={['top']} style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.gameBackBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.gameTitle}>Scramble</Text>
        <Text style={styles.gameScore}>Score: {score}/{SCRAMBLE_WORDS.length}</Text>
      </View>

      <View style={styles.scrambleCard}>
        <Text style={styles.scrambleHint}>Indice: {SCRAMBLE_WORDS[wordIndex].hint}</Text>
        <View style={styles.scrambleLetters}>
          {scrambled.split('').map((l, i) => (
            <View key={i} style={styles.scrambleLetter}>
              <Text style={styles.scrambleLetterText}>{l}</Text>
            </View>
          ))}
        </View>
        <TextInput
          style={styles.scrambleInput}
          value={guess}
          onChangeText={setGuess}
          placeholder="Votre reponse..."
          placeholderTextColor={theme.textTertiary}
          autoCapitalize="characters"
          returnKeyType="done"
          onSubmitEditing={handleCheck}
        />
        {feedback ? (
          <Text style={[styles.feedback, feedback === 'Correct !' ? styles.feedbackSuccess : styles.feedbackError]}>
            {feedback}
          </Text>
        ) : null}
        <Pressable style={styles.checkButton} onPress={handleCheck}>
          <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.checkButtonGradient}>
            <Text style={styles.checkButtonText}>Verifier</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ---- SUDOKU GAME (4x4 simplified) ----
const SUDOKU_PUZZLE = [
  [1, 0, 3, 0],
  [0, 3, 0, 1],
  [3, 0, 1, 0],
  [0, 1, 0, 3],
];
const SUDOKU_SOLUTION = [
  [1, 2, 3, 4],
  [4, 3, 2, 1],
  [3, 4, 1, 2],
  [2, 1, 4, 3],
];

function SudokuGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [grid, setGrid] = useState(() =>
    SUDOKU_PUZZLE.map(row => row.map(cell => (cell === 0 ? '' : String(cell))))
  );
  const { showAlert } = useAlert();

  const isEditable = useCallback((r: number, c: number) => SUDOKU_PUZZLE[r][c] === 0, []);

  const handleCellChange = useCallback((r: number, c: number, val: string) => {
    if (!isEditable(r, c)) return;
    const num = val.replace(/[^1-4]/g, '').slice(-1);
    setGrid(prev => {
      const newGrid = prev.map(row => [...row]);
      newGrid[r][c] = num;
      return newGrid;
    });
  }, [isEditable]);

  const handleCheck = useCallback(() => {
    const isComplete = grid.every((row, r) =>
      row.every((cell, c) => cell === String(SUDOKU_SOLUTION[r][c]))
    );
    if (isComplete) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onWin();
      showAlert('Bravo !', 'Vous avez resolu le Sudoku !');
    } else {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showAlert('Pas encore', 'Il y a des erreurs dans la grille. Reessayez !');
    }
  }, [grid, onWin, showAlert]);

  return (
    <SafeAreaView edges={['top']} style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.gameBackBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.gameTitle}>Sudoku 4x4</Text>
        <Text style={styles.gameScore}>1-4 seulement</Text>
      </View>

      <View style={styles.sudokuCard}>
        <Text style={styles.sudokuInstructions}>Remplissez la grille: chaque ligne et colonne doit contenir 1, 2, 3, 4</Text>
        <View style={styles.sudokuGrid}>
          {grid.map((row, r) => (
            <View key={r} style={styles.sudokuRow}>
              {row.map((cell, c) => (
                <TextInput
                  key={`${r}-${c}`}
                  style={[
                    styles.sudokuCell,
                    !isEditable(r, c) && styles.sudokuCellFixed,
                  ]}
                  value={cell}
                  onChangeText={(val) => handleCellChange(r, c, val)}
                  editable={isEditable(r, c)}
                  keyboardType="number-pad"
                  maxLength={1}
                  textAlign="center"
                />
              ))}
            </View>
          ))}
        </View>
        <Pressable style={styles.checkButton} onPress={handleCheck}>
          <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.checkButtonGradient}>
            <Text style={styles.checkButtonText}>Verifier la grille</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ---- CROSSWORD (Simplified) ----
const CROSSWORD_DATA = {
  across: [
    { number: 1, clue: 'Plateforme WEECO LAB connecte formateurs et...', answer: 'ENTREPRISES', row: 0, col: 0 },
    { number: 3, clue: 'Methode agile populaire', answer: 'SCRUM', row: 2, col: 0 },
  ],
  down: [
    { number: 2, clue: "Action de former", answer: 'EDUQUER', row: 0, col: 2 },
  ],
};

function CrosswordGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({
    across_1: '',
    across_3: '',
    down_2: '',
  });
  const { showAlert } = useAlert();

  const handleCheck = useCallback(() => {
    const correct =
      answers.across_1.toUpperCase().trim() === 'ENTREPRISES' &&
      answers.across_3.toUpperCase().trim() === 'SCRUM' &&
      answers.down_2.toUpperCase().trim() === 'EDUQUER';

    if (correct) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onWin();
      showAlert('Bravo !', 'Mots croises resolus !');
    } else {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showAlert('Essayez encore', 'Certaines reponses ne sont pas correctes.');
    }
  }, [answers, onWin, showAlert]);

  return (
    <SafeAreaView edges={['top']} style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.gameBackBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.gameTitle}>Mots Croises</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <View style={styles.crosswordCard}>
          <Text style={styles.crosswordSection}>HORIZONTAL</Text>
          {CROSSWORD_DATA.across.map((item) => (
            <View key={item.number} style={styles.crosswordClue}>
              <View style={styles.clueNumber}>
                <Text style={styles.clueNumberText}>{item.number}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.clueText}>{item.clue}</Text>
                <TextInput
                  style={styles.crosswordInput}
                  value={answers[`across_${item.number}`]}
                  onChangeText={(val) => setAnswers(prev => ({ ...prev, [`across_${item.number}`]: val }))}
                  placeholder={`${item.answer.length} lettres`}
                  placeholderTextColor={theme.textTertiary}
                  autoCapitalize="characters"
                />
              </View>
            </View>
          ))}

          <Text style={[styles.crosswordSection, { marginTop: 20 }]}>VERTICAL</Text>
          {CROSSWORD_DATA.down.map((item) => (
            <View key={item.number} style={styles.crosswordClue}>
              <View style={styles.clueNumber}>
                <Text style={styles.clueNumberText}>{item.number}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.clueText}>{item.clue}</Text>
                <TextInput
                  style={styles.crosswordInput}
                  value={answers[`down_${item.number}`]}
                  onChangeText={(val) => setAnswers(prev => ({ ...prev, [`down_${item.number}`]: val }))}
                  placeholder={`${item.answer.length} lettres`}
                  placeholderTextColor={theme.textTertiary}
                  autoCapitalize="characters"
                />
              </View>
            </View>
          ))}

          <Pressable style={styles.checkButton} onPress={handleCheck}>
            <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.checkButtonGradient}>
              <Text style={styles.checkButtonText}>Verifier les reponses</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---- QUIZ GAME ----
const QUIZ_QUESTIONS = [
  { q: 'Que signifie CNV ?', options: ['Communication Non Violente', 'Centre National de Verification', 'Concept Numerique Virtuel'], correct: 0 },
  { q: 'Quelle methodologie utilise des sprints ?', options: ['Kanban', 'Scrum', 'Waterfall'], correct: 1 },
  { q: 'PMP est une certification en:', options: ['Marketing', 'Gestion de projet', 'Finance'], correct: 1 },
  { q: 'Le ROI mesure:', options: ['Le retour sur investissement', "Le registre officiel des inscriptions", 'La rotation des initiatives'], correct: 0 },
];

function QuizGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const { showAlert } = useAlert();

  const handleAnswer = useCallback((index: number) => {
    setSelected(index);
    setShowResult(true);
    if (index === QUIZ_QUESTIONS[qIndex].correct) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(prev => prev + 1);
    } else {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    setTimeout(() => {
      if (qIndex < QUIZ_QUESTIONS.length - 1) {
        setQIndex(prev => prev + 1);
        setSelected(null);
        setShowResult(false);
      } else {
        const finalScore = score + (index === QUIZ_QUESTIONS[qIndex].correct ? 1 : 0);
        if (finalScore >= QUIZ_QUESTIONS.length / 2) onWin();
        showAlert('Quiz termine !', `Score: ${finalScore}/${QUIZ_QUESTIONS.length}`);
      }
    }, 1200);
  }, [qIndex, score, onWin, showAlert]);

  const q = QUIZ_QUESTIONS[qIndex];

  return (
    <SafeAreaView edges={['top']} style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.gameBackBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.gameTitle}>Quiz WEECO LAB</Text>
        <Text style={styles.gameScore}>{qIndex + 1}/{QUIZ_QUESTIONS.length}</Text>
      </View>

      <View style={styles.quizCard}>
        <Text style={styles.quizQuestion}>{q.q}</Text>
        {q.options.map((opt, i) => (
          <Pressable
            key={i}
            style={[styles.quizOption, showResult && i === q.correct && styles.quizOptionCorrect, showResult && i === selected && i !== q.correct && styles.quizOptionWrong]}
            onPress={() => !showResult ? handleAnswer(i) : null}
            disabled={showResult}
          >
            <Text style={[styles.quizOptionText, showResult && i === q.correct && { color: '#FFFFFF' }, showResult && i === selected && i !== q.correct && { color: '#FFFFFF' }]}>
              {opt}
            </Text>
          </Pressable>
        ))}
        <View style={styles.quizProgress}>
          {QUIZ_QUESTIONS.map((_, i) => (
            <View key={i} style={[styles.quizDot, i <= qIndex && styles.quizDotActive]} />
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

// ---- TETRIS GAME ----
const TETRIS_COLS = 10;
const TETRIS_ROWS = 18;
const TETRO_PIECES: { shape: number[][]; color: string }[] = [
  { shape: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], color: '#00BCD4' },
  { shape: [[1,1],[1,1]], color: '#FFC107' },
  { shape: [[0,1,0],[1,1,1],[0,0,0]], color: '#9C27B0' },
  { shape: [[0,1,1],[1,1,0],[0,0,0]], color: '#4CAF50' },
  { shape: [[1,1,0],[0,1,1],[0,0,0]], color: '#F44336' },
  { shape: [[0,0,1],[1,1,1],[0,0,0]], color: '#FF9800' },
  { shape: [[1,0,0],[1,1,1],[0,0,0]], color: '#2196F3' },
];

function createEmptyBoard(): (string | null)[][] {
  return Array.from({ length: TETRIS_ROWS }, () => Array(TETRIS_COLS).fill(null));
}

function randomPiece() {
  const t = TETRO_PIECES[Math.floor(Math.random() * TETRO_PIECES.length)];
  return { shape: t.shape.map(r => [...r]), color: t.color, row: 0, col: Math.floor((TETRIS_COLS - t.shape[0].length) / 2) };
}

function rotatePieceMatrix(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = [];
  for (let c = 0; c < cols; c++) {
    const newRow: number[] = [];
    for (let r = rows - 1; r >= 0; r--) newRow.push(matrix[r][c]);
    rotated.push(newRow);
  }
  return rotated;
}

function hasCollision(board: (string | null)[][], shape: number[][], row: number, col: number): boolean {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const nr = row + r;
        const nc = col + c;
        if (nr < 0 || nr >= TETRIS_ROWS || nc < 0 || nc >= TETRIS_COLS) return true;
        if (board[nr][nc]) return true;
      }
    }
  }
  return false;
}

function TetrisGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [board, setBoard] = useState<(string | null)[][]>(createEmptyBoard);
  const [piece, setPiece] = useState(randomPiece);
  const [tScore, setTScore] = useState(0);
  const [tLines, setTLines] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const boardRef = useRef(board);
  const pieceRef = useRef(piece);
  const gameOverRef = useRef(gameOver);
  const pausedRef = useRef(isPaused);
  const { showAlert } = useAlert();

  boardRef.current = board;
  pieceRef.current = piece;
  gameOverRef.current = gameOver;
  pausedRef.current = isPaused;

  const lockAndSpawn = useCallback(() => {
    const b = boardRef.current.map(r => [...r]);
    const p = pieceRef.current;
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[r].length; c++) {
        if (p.shape[r][c]) {
          const br = p.row + r;
          const bc = p.col + c;
          if (br >= 0 && br < TETRIS_ROWS && bc >= 0 && bc < TETRIS_COLS) b[br][bc] = p.color;
        }
      }
    }
    let cleared = 0;
    const newBoard = b.filter(row => { if (row.every(cell => cell !== null)) { cleared++; return false; } return true; });
    while (newBoard.length < TETRIS_ROWS) newBoard.unshift(Array(TETRIS_COLS).fill(null));
    const scoreAdd = cleared === 1 ? 100 : cleared === 2 ? 300 : cleared === 3 ? 500 : cleared >= 4 ? 800 : 0;
    setBoard(newBoard);
    setTScore(prev => prev + scoreAdd);
    setTLines(prev => {
      const nl = prev + cleared;
      if (nl >= 10) onWin();
      return nl;
    });
    const next = randomPiece();
    if (hasCollision(newBoard, next.shape, next.row, next.col)) {
      setGameOver(true);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showAlert('Game Over', `Score: ${tScore + scoreAdd} | Lignes: ${tLines + cleared}`);
    } else {
      setPiece(next);
    }
  }, [tScore, tLines, onWin, showAlert]);

  const moveDown = useCallback(() => {
    if (gameOverRef.current || pausedRef.current) return;
    const p = pieceRef.current;
    if (!hasCollision(boardRef.current, p.shape, p.row + 1, p.col)) {
      setPiece(prev => ({ ...prev, row: prev.row + 1 }));
    } else {
      lockAndSpawn();
    }
  }, [lockAndSpawn]);

  useEffect(() => {
    if (gameOver || isPaused) { if (intervalRef.current) clearInterval(intervalRef.current); return; }
    const speed = Math.max(150, 600 - Math.floor(tLines / 5) * 80);
    intervalRef.current = setInterval(moveDown, speed);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [gameOver, isPaused, tLines, moveDown]);

  const moveLeft = useCallback(() => {
    if (gameOverRef.current || pausedRef.current) return;
    const p = pieceRef.current;
    if (!hasCollision(boardRef.current, p.shape, p.row, p.col - 1)) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      setPiece(prev => ({ ...prev, col: prev.col - 1 }));
    }
  }, []);

  const moveRight = useCallback(() => {
    if (gameOverRef.current || pausedRef.current) return;
    const p = pieceRef.current;
    if (!hasCollision(boardRef.current, p.shape, p.row, p.col + 1)) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      setPiece(prev => ({ ...prev, col: prev.col + 1 }));
    }
  }, []);

  const rotateCurrent = useCallback(() => {
    if (gameOverRef.current || pausedRef.current) return;
    const p = pieceRef.current;
    const rotated = rotatePieceMatrix(p.shape);
    if (!hasCollision(boardRef.current, rotated, p.row, p.col)) {
      if (Platform.OS !== 'web') Haptics.selectionAsync();
      setPiece(prev => ({ ...prev, shape: rotated }));
    }
  }, []);

  const hardDrop = useCallback(() => {
    if (gameOverRef.current || pausedRef.current) return;
    const p = pieceRef.current;
    let newRow = p.row;
    while (!hasCollision(boardRef.current, p.shape, newRow + 1, p.col)) newRow++;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPiece(prev => ({ ...prev, row: newRow }));
    setTimeout(lockAndSpawn, 50);
  }, [lockAndSpawn]);

  const restart = useCallback(() => {
    setBoard(createEmptyBoard());
    setPiece(randomPiece());
    setTScore(0);
    setTLines(0);
    setGameOver(false);
    setIsPaused(false);
  }, []);

  const displayBoard = useMemo(() => {
    const b = board.map(r => [...r]);
    const p = piece;
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[r].length; c++) {
        if (p.shape[r][c]) {
          const br = p.row + r;
          const bc = p.col + c;
          if (br >= 0 && br < TETRIS_ROWS && bc >= 0 && bc < TETRIS_COLS) b[br][bc] = p.color;
        }
      }
    }
    return b;
  }, [board, piece]);

  const screenW = Dimensions.get('window').width;
  const cellSz = Math.floor(Math.min(22, (screenW - 64) / TETRIS_COLS));

  return (
    <SafeAreaView edges={['top']} style={styles.gameContainer}>
      <View style={styles.gameHeader}>
        <Pressable onPress={onBack} style={styles.gameBackBtn}>
          <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.gameTitle}>Tetris</Text>
        <Pressable onPress={() => setIsPaused(p => !p)} style={styles.gameBackBtn}>
          <Ionicons name={isPaused ? 'play' : 'pause'} size={20} color={theme.primaryLime} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ alignItems: 'center' as const, padding: 16 }} showsVerticalScrollIndicator={false}>
        <View style={tetrisStyles.scoreBar}>
          <View style={tetrisStyles.scoreItem}>
            <Text style={tetrisStyles.scoreLabel}>Score</Text>
            <Text style={tetrisStyles.scoreVal}>{tScore.toLocaleString()}</Text>
          </View>
          <View style={tetrisStyles.scoreItem}>
            <Text style={tetrisStyles.scoreLabel}>Lignes</Text>
            <Text style={tetrisStyles.scoreVal}>{tLines}</Text>
          </View>
          <View style={tetrisStyles.scoreItem}>
            <Text style={tetrisStyles.scoreLabel}>Niveau</Text>
            <Text style={tetrisStyles.scoreVal}>{Math.floor(tLines / 5) + 1}</Text>
          </View>
        </View>

        <View style={[tetrisStyles.board, { width: cellSz * TETRIS_COLS + 4 }]}>
          {displayBoard.map((row, r) => (
            <View key={r} style={tetrisStyles.row}>
              {row.map((cell, c) => (
                <View
                  key={c}
                  style={[
                    tetrisStyles.cell,
                    { width: cellSz, height: cellSz },
                    cell ? { backgroundColor: cell, borderColor: cell + '80', borderWidth: 1 } : {},
                  ]}
                />
              ))}
            </View>
          ))}
          {gameOver ? (
            <View style={tetrisStyles.overlay}>
              <Text style={tetrisStyles.overlayText}>GAME OVER</Text>
              <Pressable style={tetrisStyles.restartBtn} onPress={restart}>
                <Text style={tetrisStyles.restartBtnText}>Rejouer</Text>
              </Pressable>
            </View>
          ) : null}
          {isPaused && !gameOver ? (
            <View style={tetrisStyles.overlay}>
              <Text style={tetrisStyles.overlayText}>PAUSE</Text>
            </View>
          ) : null}
        </View>

        <View style={tetrisStyles.controls}>
          <View style={tetrisStyles.controlRow}>
            <Pressable style={tetrisStyles.ctrlBtn} onPress={moveLeft}>
              <Ionicons name="arrow-back" size={28} color={theme.textPrimary} />
            </Pressable>
            <Pressable style={[tetrisStyles.ctrlBtn, tetrisStyles.ctrlBtnAccent]} onPress={hardDrop}>
              <Ionicons name="arrow-down" size={28} color="#0D1B0F" />
            </Pressable>
            <Pressable style={tetrisStyles.ctrlBtn} onPress={moveRight}>
              <Ionicons name="arrow-forward" size={28} color={theme.textPrimary} />
            </Pressable>
          </View>
          <View style={tetrisStyles.controlRow}>
            <Pressable style={[tetrisStyles.ctrlBtn, { flex: 1 }]} onPress={rotateCurrent}>
              <Ionicons name="refresh" size={24} color={theme.primaryLime} />
              <Text style={tetrisStyles.ctrlLabel}>Rotation</Text>
            </Pressable>
            <Pressable style={[tetrisStyles.ctrlBtn, { flex: 1 }]} onPress={moveDown}>
              <Ionicons name="chevron-down" size={24} color={theme.primaryLime} />
              <Text style={tetrisStyles.ctrlLabel}>Descendre</Text>
            </Pressable>
          </View>
        </View>

        {gameOver ? (
          <Pressable style={styles.checkButton} onPress={restart}>
            <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.checkButtonGradient}>
              <Text style={styles.checkButtonText}>Nouvelle partie</Text>
            </LinearGradient>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const tetrisStyles = StyleSheet.create({
  scoreBar: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', backgroundColor: theme.surface, borderRadius: 14, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  scoreItem: { alignItems: 'center', gap: 2 },
  scoreLabel: { fontSize: 11, fontWeight: '600', color: theme.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  scoreVal: { fontSize: 20, fontWeight: '800', color: theme.primaryLime },
  board: { backgroundColor: '#0A140B', borderRadius: 8, padding: 2, borderWidth: 2, borderColor: theme.primaryLime + '30', overflow: 'hidden', position: 'relative' },
  row: { flexDirection: 'row' },
  cell: { backgroundColor: '#111D13', borderWidth: 0.5, borderColor: '#1A2E1C' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', borderRadius: 6, gap: 14 },
  overlayText: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', letterSpacing: 3 },
  restartBtn: { backgroundColor: theme.primaryLime, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 },
  restartBtnText: { fontSize: 15, fontWeight: '700', color: '#0D1B0F' },
  controls: { width: '100%', marginTop: 20, gap: 10 },
  controlRow: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  ctrlBtn: { width: 72, height: 56, borderRadius: 14, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  ctrlBtnAccent: { backgroundColor: theme.primaryLime, borderColor: theme.primaryLime },
  ctrlLabel: { fontSize: 10, fontWeight: '600', color: theme.primaryLime, marginTop: 2 },
});

// ---- MAIN GAMES SCREEN ----
export default function GamesScreen() {
  const insets = useSafeAreaInsets();
  const [activeGame, setActiveGame] = useState<GameType>('menu');
  const { addPoints, points, subscriptionTier } = useApp();
  const { showAlert } = useAlert();

  const gamesAccess = (subscriptionTier === 'elite' || subscriptionTier === 'expert') ? 5 : (subscriptionTier === 'premium' || subscriptionTier === 'pro') ? 3 : subscriptionTier === 'starter' ? 1 : 2;

  const gamesList = [
    { id: 'scramble' as GameType, name: 'Scramble', icon: 'text' as const, description: 'Trouvez le mot cache', color: theme.primaryLime, locked: false },
    { id: 'sudoku' as GameType, name: 'Sudoku', icon: 'grid' as const, description: 'Completez la grille', color: theme.vibrant.purple, locked: gamesAccess < 2 },
    { id: 'crossword' as GameType, name: 'Mots Croises', icon: 'apps' as const, description: 'Remplissez les mots', color: theme.vibrant.pink, locked: gamesAccess < 3 },
    { id: 'quiz' as GameType, name: 'Quiz WEECO LAB', icon: 'help-circle' as const, description: 'Testez vos connaissances', color: theme.vibrant.orange, locked: gamesAccess < 4 },
    { id: 'tetris' as GameType, name: 'Tetris', icon: 'game-controller' as const, description: 'Le classique des classiques', color: '#00BCD4', locked: gamesAccess < 5 },
  ];

  const handleWin = useCallback(() => {
    addPoints(1);
  }, [addPoints]);

  const handleSelectGame = useCallback((game: typeof gamesList[0]) => {
    if (game.locked) {
      showAlert('Jeu verrouille', 'Passez a un abonnement superieur pour debloquer ce jeu.');
      return;
    }
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setActiveGame(game.id);
  }, [showAlert]);

  if (activeGame === 'scramble') return <ScrambleGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'sudoku') return <SudokuGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'crossword') return <CrosswordGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'quiz') return <QuizGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'tetris') return <TetrisGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Gradient Header */}
        <LinearGradient
          colors={[theme.darkGradientStart, theme.darkGradientMid, theme.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.menuHeaderGradient}
        >
          <View style={styles.brainIcon}>
            <MaterialCommunityIcons name="brain" size={40} color={theme.primaryLime} />
          </View>
          <Text style={styles.menuTitle}>Brain Gymnastics</Text>
          <Text style={styles.menuSubtitle}>Jouez, gagnez des points et amusez-vous !</Text>
          <View style={styles.pointsBanner}>
            <Ionicons name="star" size={18} color={theme.gold} />
            <Text style={styles.pointsBannerText}>{points} points accumules</Text>
          </View>
        </LinearGradient>

        <View style={styles.gamesGrid}>
          {gamesList.map((game) => (
            <Pressable
              key={game.id}
              style={[styles.gameCard, game.locked && styles.gameCardLocked]}
              onPress={() => handleSelectGame(game)}
            >
              {game.locked ? (
                <View style={[styles.gameIconCircle, { backgroundColor: theme.border }]}>
                  <Ionicons name="lock-closed" size={28} color={theme.textTertiary} />
                </View>
              ) : (
                <View style={[styles.gameIconCircle, { backgroundColor: game.color + '20' }]}>
                  <Ionicons name={game.icon} size={28} color={game.color} />
                </View>
              )}
              <Text style={[styles.gameCardName, game.locked && styles.gameCardNameLocked]}>{game.name}</Text>
              <Text style={styles.gameCardDesc}>{game.locked ? 'Abonnement superieur requis' : game.description}</Text>
              {!game.locked ? (
                <LinearGradient
                  colors={[theme.primary, theme.primaryLime]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playBadge}
                >
                  <Ionicons name="play" size={12} color="#0D1B0F" />
                  <Text style={styles.playBadgeText}>Jouer</Text>
                </LinearGradient>
              ) : null}
            </Pressable>
          ))}
        </View>

        {/* How points work */}
        <View style={styles.pointsInfoCard}>
          <Text style={styles.pointsInfoTitle}>Comment gagner des points ?</Text>
          <View style={styles.pointsInfoItem}>
            <View style={[styles.pointsInfoIconBg, { backgroundColor: theme.gold + '20' }]}>
              <Ionicons name="trophy" size={16} color={theme.gold} />
            </View>
            <Text style={styles.pointsInfoText}>Gagner un jeu: +1 point</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <View style={[styles.pointsInfoIconBg, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="create" size={16} color={theme.primaryLime} />
            </View>
            <Text style={styles.pointsInfoText}>Publier un post: +1 point</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <View style={[styles.pointsInfoIconBg, { backgroundColor: theme.heartRed + '20' }]}>
              <Ionicons name="heart" size={16} color={theme.heartRed} />
            </View>
            <Text style={styles.pointsInfoText}>Recevoir un like: +5 points</Text>
          </View>
          <View style={styles.pointsInfoItem}>
            <View style={[styles.pointsInfoIconBg, { backgroundColor: theme.secondary + '20' }]}>
              <Ionicons name="share-social" size={16} color={theme.secondary} />
            </View>
            <Text style={styles.pointsInfoText}>Partager WEECO LAB a 5 contacts: +100 points</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },

  // Menu
  menuHeaderGradient: { alignItems: 'center' as const, paddingTop: 24, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  brainIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: theme.surface, alignItems: 'center' as const, justifyContent: 'center' as const, marginBottom: 12, borderWidth: 2, borderColor: theme.primaryLime + '40', ...theme.shadows.cardElevated },
  menuTitle: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  menuSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  pointsBanner: { flexDirection: 'row' as const, alignItems: 'center' as const, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginTop: 12, gap: 6 },
  pointsBannerText: { fontSize: 14, fontWeight: '700', color: theme.gold },

  gamesGrid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, paddingHorizontal: 12, gap: 12, marginTop: 20 },
  gameCard: { width: '46%' as any, flexGrow: 1, backgroundColor: theme.surface, borderRadius: 18, padding: 20, alignItems: 'center' as const, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  gameCardLocked: { opacity: 0.5 },
  gameIconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center' as const, justifyContent: 'center' as const, marginBottom: 12 },
  gameCardName: { fontSize: 16, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 },
  gameCardNameLocked: { color: theme.textTertiary },
  gameCardDesc: { fontSize: 12, color: theme.textSecondary, textAlign: 'center' as const },
  playBadge: { flexDirection: 'row' as const, alignItems: 'center' as const, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6, marginTop: 12, gap: 4 },
  playBadgeText: { fontSize: 12, fontWeight: '700', color: '#0D1B0F' },

  pointsInfoCard: { margin: 16, backgroundColor: theme.surface, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  pointsInfoTitle: { fontSize: 16, fontWeight: '700', color: theme.textPrimary, marginBottom: 14 },
  pointsInfoItem: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, marginBottom: 10 },
  pointsInfoIconBg: { width: 32, height: 32, borderRadius: 10, alignItems: 'center' as const, justifyContent: 'center' as const },
  pointsInfoText: { fontSize: 14, color: theme.textSecondary, fontWeight: '500' },

  // Game shared
  gameContainer: { flex: 1, backgroundColor: theme.background },
  gameHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  gameBackBtn: { width: 44, height: 44, alignItems: 'center' as const, justifyContent: 'center' as const },
  gameTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  gameScore: { fontSize: 14, fontWeight: '600', color: theme.primaryLime },

  checkButton: { borderRadius: 14, overflow: 'hidden' as const, marginTop: 20 },
  checkButtonGradient: { paddingVertical: 14, alignItems: 'center' as const },
  checkButtonText: { fontSize: 16, fontWeight: '700', color: '#0D1B0F' },

  feedback: { textAlign: 'center' as const, fontSize: 15, fontWeight: '700', marginTop: 10 },
  feedbackSuccess: { color: theme.primaryLime },
  feedbackError: { color: theme.error },

  // Scramble
  scrambleCard: { margin: 16, backgroundColor: theme.surface, borderRadius: 18, padding: 24, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  scrambleHint: { fontSize: 14, color: theme.textSecondary, marginBottom: 20, textAlign: 'center' as const },
  scrambleLetters: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center' as const, gap: 8, marginBottom: 24 },
  scrambleLetter: { width: 44, height: 48, backgroundColor: theme.primaryLime + '15', borderRadius: 10, alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 1.5, borderColor: theme.primaryLime + '40' },
  scrambleLetterText: { fontSize: 20, fontWeight: '800', color: theme.primaryLime },
  scrambleInput: { backgroundColor: theme.backgroundTertiary, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, fontWeight: '700', textAlign: 'center' as const, color: theme.textPrimary, letterSpacing: 2, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },

  // Sudoku
  sudokuCard: { margin: 16, backgroundColor: theme.surface, borderRadius: 18, padding: 24, alignItems: 'center' as const, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  sudokuInstructions: { fontSize: 13, color: theme.textSecondary, marginBottom: 16, textAlign: 'center' as const },
  sudokuGrid: { borderWidth: 2, borderColor: theme.primaryLime, borderRadius: 4 },
  sudokuRow: { flexDirection: 'row' as const },
  sudokuCell: { width: 56, height: 56, borderWidth: 1, borderColor: theme.border, textAlign: 'center' as const, fontSize: 22, fontWeight: '700', color: theme.textPrimary, backgroundColor: theme.backgroundTertiary, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  sudokuCellFixed: { backgroundColor: theme.primary + '25', color: theme.primaryLime },

  // Crossword
  crosswordCard: { backgroundColor: theme.surface, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  crosswordSection: { fontSize: 12, fontWeight: '700', color: theme.textTertiary, letterSpacing: 1, marginBottom: 12 },
  crosswordClue: { flexDirection: 'row' as const, gap: 12, marginBottom: 16 },
  clueNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.primary, alignItems: 'center' as const, justifyContent: 'center' as const },
  clueNumberText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  clueText: { fontSize: 14, color: theme.textPrimary, fontWeight: '500', marginBottom: 6 },
  crosswordInput: { backgroundColor: theme.backgroundTertiary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, fontWeight: '600', color: theme.textPrimary, letterSpacing: 1, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },

  // Quiz
  quizCard: { margin: 16, backgroundColor: theme.surface, borderRadius: 18, padding: 24, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  quizQuestion: { fontSize: 18, fontWeight: '700', color: theme.textPrimary, marginBottom: 24, lineHeight: 26 },
  quizOption: { borderWidth: 2, borderColor: theme.border, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 20, marginBottom: 12 },
  quizOptionCorrect: { borderColor: theme.primaryLime, backgroundColor: theme.primary },
  quizOptionWrong: { borderColor: theme.error, backgroundColor: theme.error },
  quizOptionText: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  quizProgress: { flexDirection: 'row' as const, justifyContent: 'center' as const, gap: 8, marginTop: 16 },
  quizDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.border },
  quizDotActive: { backgroundColor: theme.primaryLime },
});
