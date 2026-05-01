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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useAlert } from '../../template';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { NeuCard } from '../../components/ui/NeuCard';

type GameType = 'menu' | 'scramble' | 'sudoku' | 'crossword' | 'quiz' | 'tetris';

// ---- SCRAMBLE ----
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
  const { colors } = useTheme();

  useEffect(() => { setScrambled(scrambleWord(SCRAMBLE_WORDS[wordIndex].word)); setGuess(''); setFeedback(''); }, [wordIndex]);

  const handleCheck = useCallback(() => {
    if (guess.toUpperCase().trim() === SCRAMBLE_WORDS[wordIndex].word) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(prev => prev + 1); setFeedback('Correct !');
      if (wordIndex < SCRAMBLE_WORDS.length - 1) setTimeout(() => setWordIndex(prev => prev + 1), 800);
      else { onWin(); showAlert('Felicitations !', `Score: ${score + 1}/${SCRAMBLE_WORDS.length}`); }
    } else { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); setFeedback('Essayez encore...'); }
  }, [guess, wordIndex, score, onWin, showAlert]);

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={gs.gameContainer}>
        <View style={[gs.gameHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Pressable onPress={onBack} style={gs.gameBackBtn}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
          <Text style={[gs.gameTitle, { color: colors.textPrimary }]}>Scramble</Text>
          <Text style={gs.gameScore}>Score: {score}/{SCRAMBLE_WORDS.length}</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          <NeuCard style={gs.card}>
            <Text style={[gs.hint, { color: colors.textSecondary }]}>Indice: {SCRAMBLE_WORDS[wordIndex].hint}</Text>
            <View style={gs.scrambleLetters}>
              {scrambled.split('').map((l, i) => <View key={i} style={gs.scrambleLetter}><Text style={gs.scrambleLetterText}>{l}</Text></View>)}
            </View>
            <TextInput style={[gs.input, { backgroundColor: colors.inputBg, color: colors.textPrimary }]} value={guess} onChangeText={setGuess} placeholder="Votre reponse..." placeholderTextColor={colors.textTertiary} autoCapitalize="characters" returnKeyType="done" onSubmitEditing={handleCheck} />
            {feedback ? <Text style={[gs.feedback, feedback === 'Correct !' ? gs.feedbackSuccess : gs.feedbackError]}>{feedback}</Text> : null}
            <Pressable style={gs.checkButton} onPress={handleCheck}>
              <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={gs.checkButtonGradient}><Text style={gs.checkButtonText}>Verifier</Text></LinearGradient>
            </Pressable>
          </NeuCard>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

// ---- SUDOKU ----
const SUDOKU_PUZZLE = [[1,0,3,0],[0,3,0,1],[3,0,1,0],[0,1,0,3]];
const SUDOKU_SOLUTION = [[1,2,3,4],[4,3,2,1],[3,4,1,2],[2,1,4,3]];

function SudokuGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [grid, setGrid] = useState(() => SUDOKU_PUZZLE.map(row => row.map(cell => (cell === 0 ? '' : String(cell)))));
  const { showAlert } = useAlert();
  const { colors } = useTheme();
  const isEditable = useCallback((r: number, c: number) => SUDOKU_PUZZLE[r][c] === 0, []);
  const handleCellChange = useCallback((r: number, c: number, val: string) => { if (!isEditable(r, c)) return; const num = val.replace(/[^1-4]/g, '').slice(-1); setGrid(prev => { const g = prev.map(row => [...row]); g[r][c] = num; return g; }); }, [isEditable]);
  const handleCheck = useCallback(() => {
    const ok = grid.every((row, r) => row.every((cell, c) => cell === String(SUDOKU_SOLUTION[r][c])));
    if (ok) { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onWin(); showAlert('Bravo !', 'Sudoku resolu !'); }
    else { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showAlert('Pas encore', 'Il y a des erreurs.'); }
  }, [grid, onWin, showAlert]);

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={gs.gameContainer}>
        <View style={[gs.gameHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Pressable onPress={onBack} style={gs.gameBackBtn}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
          <Text style={[gs.gameTitle, { color: colors.textPrimary }]}>Sudoku 4x4</Text>
          <Text style={gs.gameScore}>1-4</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16, alignItems: 'center' }} showsVerticalScrollIndicator={false}>
          <NeuCard style={[gs.card, { alignItems: 'center' }]}>
            <Text style={[gs.hint, { color: colors.textSecondary }]}>Chaque ligne et colonne: 1, 2, 3, 4</Text>
            <View style={{ borderWidth: 2, borderColor: theme.primaryLime, borderRadius: 4 }}>
              {grid.map((row, r) => (
                <View key={r} style={{ flexDirection: 'row' }}>
                  {row.map((cell, c) => (
                    <TextInput
                      key={`${r}-${c}`}
                      style={[
                        { width: 56, height: 56, borderWidth: 1, borderColor: colors.border, textAlign: 'center', fontSize: 22, fontWeight: '700', color: colors.textPrimary, backgroundColor: colors.inputBg },
                        !isEditable(r, c) && { backgroundColor: theme.primary + '25', color: theme.primaryLime },
                        Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {},
                      ]}
                      value={cell}
                      onChangeText={(val) => handleCellChange(r, c, val)}
                      editable={isEditable(r, c)}
                      keyboardType="number-pad"
                      maxLength={1}
                    />
                  ))}
                </View>
              ))}
            </View>
            <Pressable style={gs.checkButton} onPress={handleCheck}>
              <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={gs.checkButtonGradient}><Text style={gs.checkButtonText}>Verifier</Text></LinearGradient>
            </Pressable>
          </NeuCard>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

// ---- CROSSWORD ----
const CROSSWORD_DATA = { across: [{ number: 1, clue: 'Plateforme WEECO LAB connecte formateurs et...', answer: 'ENTREPRISES', row: 0, col: 0 }, { number: 3, clue: 'Methode agile populaire', answer: 'SCRUM', row: 2, col: 0 }], down: [{ number: 2, clue: "Action de former", answer: 'EDUQUER', row: 0, col: 2 }] };

function CrosswordGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({ across_1: '', across_3: '', down_2: '' });
  const { showAlert } = useAlert();
  const { colors } = useTheme();
  const handleCheck = useCallback(() => {
    const ok = answers.across_1.toUpperCase().trim() === 'ENTREPRISES' && answers.across_3.toUpperCase().trim() === 'SCRUM' && answers.down_2.toUpperCase().trim() === 'EDUQUER';
    if (ok) { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onWin(); showAlert('Bravo !', 'Mots croises resolus !'); }
    else { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showAlert('Essayez encore', 'Certaines reponses sont incorrectes.'); }
  }, [answers, onWin, showAlert]);

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={gs.gameContainer}>
        <View style={[gs.gameHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Pressable onPress={onBack} style={gs.gameBackBtn}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
          <Text style={[gs.gameTitle, { color: colors.textPrimary }]}>Mots Croises</Text>
          <View style={{ width: 60 }} />
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          <NeuCard style={gs.card}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textTertiary, letterSpacing: 1, marginBottom: 12 }}>HORIZONTAL</Text>
            {CROSSWORD_DATA.across.map((item) => (
              <View key={item.number} style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 14, fontWeight: '700', color: '#FFF' }}>{item.number}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: '500', marginBottom: 6 }}>{item.clue}</Text>
                  <TextInput style={[gs.input, { backgroundColor: colors.inputBg, color: colors.textPrimary, textAlign: 'left', letterSpacing: 1 }]} value={answers[`across_${item.number}`]} onChangeText={(val) => setAnswers(prev => ({ ...prev, [`across_${item.number}`]: val }))} placeholder={`${item.answer.length} lettres`} placeholderTextColor={colors.textTertiary} autoCapitalize="characters" />
                </View>
              </View>
            ))}
            <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textTertiary, letterSpacing: 1, marginTop: 20, marginBottom: 12 }}>VERTICAL</Text>
            {CROSSWORD_DATA.down.map((item) => (
              <View key={item.number} style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 14, fontWeight: '700', color: '#FFF' }}>{item.number}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: colors.textPrimary, fontWeight: '500', marginBottom: 6 }}>{item.clue}</Text>
                  <TextInput style={[gs.input, { backgroundColor: colors.inputBg, color: colors.textPrimary, textAlign: 'left', letterSpacing: 1 }]} value={answers[`down_${item.number}`]} onChangeText={(val) => setAnswers(prev => ({ ...prev, [`down_${item.number}`]: val }))} placeholder={`${item.answer.length} lettres`} placeholderTextColor={colors.textTertiary} autoCapitalize="characters" />
                </View>
              </View>
            ))}
            <Pressable style={gs.checkButton} onPress={handleCheck}>
              <LinearGradient colors={[theme.primary, theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={gs.checkButtonGradient}><Text style={gs.checkButtonText}>Verifier</Text></LinearGradient>
            </Pressable>
          </NeuCard>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

// ---- QUIZ ----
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
  const { colors } = useTheme();
  const handleAnswer = useCallback((index: number) => {
    setSelected(index); setShowResult(true);
    if (index === QUIZ_QUESTIONS[qIndex].correct) { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setScore(prev => prev + 1); }
    else if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setTimeout(() => { if (qIndex < QUIZ_QUESTIONS.length - 1) { setQIndex(prev => prev + 1); setSelected(null); setShowResult(false); } else { const fs = score + (index === QUIZ_QUESTIONS[qIndex].correct ? 1 : 0); if (fs >= QUIZ_QUESTIONS.length / 2) onWin(); showAlert('Quiz termine !', `Score: ${fs}/${QUIZ_QUESTIONS.length}`); } }, 1200);
  }, [qIndex, score, onWin, showAlert]);
  const q = QUIZ_QUESTIONS[qIndex];

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={gs.gameContainer}>
        <View style={[gs.gameHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Pressable onPress={onBack} style={gs.gameBackBtn}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
          <Text style={[gs.gameTitle, { color: colors.textPrimary }]}>Quiz WEECO LAB</Text>
          <Text style={gs.gameScore}>{qIndex + 1}/{QUIZ_QUESTIONS.length}</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          <NeuCard style={gs.card}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 24, lineHeight: 26 }}>{q.q}</Text>
            {q.options.map((opt, i) => (
              <Pressable key={i} style={[{ borderWidth: 2, borderColor: colors.border, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 20, marginBottom: 12 }, showResult && i === q.correct && { borderColor: theme.primaryLime, backgroundColor: theme.primary }, showResult && i === selected && i !== q.correct && { borderColor: theme.error, backgroundColor: theme.error }]} onPress={() => !showResult ? handleAnswer(i) : null} disabled={showResult}>
                <Text style={[{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }, showResult && i === q.correct && { color: '#FFF' }, showResult && i === selected && i !== q.correct && { color: '#FFF' }]}>{opt}</Text>
              </Pressable>
            ))}
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 16 }}>
              {QUIZ_QUESTIONS.map((_, i) => <View key={i} style={[{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.border }, i <= qIndex && { backgroundColor: theme.primaryLime }]} />)}
            </View>
          </NeuCard>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

// ---- TETRIS ----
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

function createEmptyBoard(): (string | null)[][] { return Array.from({ length: TETRIS_ROWS }, () => Array(TETRIS_COLS).fill(null)); }
function randomPiece() { const t = TETRO_PIECES[Math.floor(Math.random() * TETRO_PIECES.length)]; return { shape: t.shape.map(r => [...r]), color: t.color, row: 0, col: Math.floor((TETRIS_COLS - t.shape[0].length) / 2) }; }
function rotatePieceMatrix(matrix: number[][]): number[][] { const rows = matrix.length; const cols = matrix[0].length; const rotated: number[][] = []; for (let c = 0; c < cols; c++) { const newRow: number[] = []; for (let r = rows - 1; r >= 0; r--) newRow.push(matrix[r][c]); rotated.push(newRow); } return rotated; }
function hasCollision(board: (string | null)[][], shape: number[][], row: number, col: number): boolean { for (let r = 0; r < shape.length; r++) for (let c = 0; c < shape[r].length; c++) if (shape[r][c]) { const nr = row + r; const nc = col + c; if (nr < 0 || nr >= TETRIS_ROWS || nc < 0 || nc >= TETRIS_COLS || board[nr][nc]) return true; } return false; }

function TetrisGame({ onWin, onBack }: { onWin: () => void; onBack: () => void }) {
  const [board, setBoard] = useState<(string | null)[][]>(createEmptyBoard);
  const [piece, setPiece] = useState(randomPiece);
  const [tScore, setTScore] = useState(0);
  const [tLines, setTLines] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const boardRef = useRef(board); const pieceRef = useRef(piece); const gameOverRef = useRef(gameOver); const pausedRef = useRef(isPaused);
  const { showAlert } = useAlert();
  const { colors } = useTheme();
  boardRef.current = board; pieceRef.current = piece; gameOverRef.current = gameOver; pausedRef.current = isPaused;

  const lockAndSpawn = useCallback(() => {
    const b = boardRef.current.map(r => [...r]); const p = pieceRef.current;
    for (let r = 0; r < p.shape.length; r++) for (let c = 0; c < p.shape[r].length; c++) if (p.shape[r][c]) { const br = p.row + r; const bc = p.col + c; if (br >= 0 && br < TETRIS_ROWS && bc >= 0 && bc < TETRIS_COLS) b[br][bc] = p.color; }
    let cleared = 0; const newBoard = b.filter(row => { if (row.every(cell => cell !== null)) { cleared++; return false; } return true; });
    while (newBoard.length < TETRIS_ROWS) newBoard.unshift(Array(TETRIS_COLS).fill(null));
    const scoreAdd = cleared === 1 ? 100 : cleared === 2 ? 300 : cleared === 3 ? 500 : cleared >= 4 ? 800 : 0;
    setBoard(newBoard); setTScore(prev => prev + scoreAdd);
    setTLines(prev => { const nl = prev + cleared; if (nl >= 10) onWin(); return nl; });
    const next = randomPiece();
    if (hasCollision(newBoard, next.shape, next.row, next.col)) { setGameOver(true); if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showAlert('Game Over', `Score: ${tScore + scoreAdd} | Lignes: ${tLines + cleared}`); }
    else setPiece(next);
  }, [tScore, tLines, onWin, showAlert]);

  const moveDown = useCallback(() => { if (gameOverRef.current || pausedRef.current) return; const p = pieceRef.current; if (!hasCollision(boardRef.current, p.shape, p.row + 1, p.col)) setPiece(prev => ({ ...prev, row: prev.row + 1 })); else lockAndSpawn(); }, [lockAndSpawn]);

  useEffect(() => { if (gameOver || isPaused) { if (intervalRef.current) clearInterval(intervalRef.current); return; } const speed = Math.max(150, 600 - Math.floor(tLines / 5) * 80); intervalRef.current = setInterval(moveDown, speed); return () => { if (intervalRef.current) clearInterval(intervalRef.current); }; }, [gameOver, isPaused, tLines, moveDown]);

  const moveLeft = useCallback(() => { if (gameOverRef.current || pausedRef.current) return; const p = pieceRef.current; if (!hasCollision(boardRef.current, p.shape, p.row, p.col - 1)) { if (Platform.OS !== 'web') Haptics.selectionAsync(); setPiece(prev => ({ ...prev, col: prev.col - 1 })); } }, []);
  const moveRight = useCallback(() => { if (gameOverRef.current || pausedRef.current) return; const p = pieceRef.current; if (!hasCollision(boardRef.current, p.shape, p.row, p.col + 1)) { if (Platform.OS !== 'web') Haptics.selectionAsync(); setPiece(prev => ({ ...prev, col: prev.col + 1 })); } }, []);
  const rotateCurrent = useCallback(() => { if (gameOverRef.current || pausedRef.current) return; const p = pieceRef.current; const rotated = rotatePieceMatrix(p.shape); if (!hasCollision(boardRef.current, rotated, p.row, p.col)) { if (Platform.OS !== 'web') Haptics.selectionAsync(); setPiece(prev => ({ ...prev, shape: rotated })); } }, []);
  const hardDrop = useCallback(() => { if (gameOverRef.current || pausedRef.current) return; const p = pieceRef.current; let newRow = p.row; while (!hasCollision(boardRef.current, p.shape, newRow + 1, p.col)) newRow++; if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setPiece(prev => ({ ...prev, row: newRow })); setTimeout(lockAndSpawn, 50); }, [lockAndSpawn]);
  const restart = useCallback(() => { setBoard(createEmptyBoard()); setPiece(randomPiece()); setTScore(0); setTLines(0); setGameOver(false); setIsPaused(false); }, []);

  const displayBoard = useMemo(() => { const b = board.map(r => [...r]); const p = piece; for (let r = 0; r < p.shape.length; r++) for (let c = 0; c < p.shape[r].length; c++) if (p.shape[r][c]) { const br = p.row + r; const bc = p.col + c; if (br >= 0 && br < TETRIS_ROWS && bc >= 0 && bc < TETRIS_COLS) b[br][bc] = p.color; } return b; }, [board, piece]);

  const [screenDims, setScreenDims] = useState(() => Dimensions.get('window'));
  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setScreenDims(window));
    return () => sub?.remove();
  }, []);
  const cellSz = Math.floor(Math.min(22, (screenDims.width - 64) / TETRIS_COLS));

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={gs.gameContainer}>
        <View style={[gs.gameHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Pressable onPress={onBack} style={gs.gameBackBtn}><Ionicons name="arrow-back" size={24} color={colors.textPrimary} /></Pressable>
          <Text style={[gs.gameTitle, { color: colors.textPrimary }]}>Tetris</Text>
          <Pressable onPress={() => setIsPaused(p => !p)} style={gs.gameBackBtn}><Ionicons name={isPaused ? 'play' : 'pause'} size={20} color={theme.primaryLime} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 16 }} showsVerticalScrollIndicator={false}>
          <View style={[{ flexDirection: 'row', justifyContent: 'space-around', width: '100%', borderRadius: 14, padding: 12, marginBottom: 16, borderWidth: 1 }, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={{ alignItems: 'center', gap: 2 }}><Text style={{ fontSize: 11, fontWeight: '600', color: colors.textTertiary, textTransform: 'uppercase' }}>Score</Text><Text style={{ fontSize: 20, fontWeight: '800', color: theme.primaryLime }}>{tScore.toLocaleString()}</Text></View>
            <View style={{ alignItems: 'center', gap: 2 }}><Text style={{ fontSize: 11, fontWeight: '600', color: colors.textTertiary, textTransform: 'uppercase' }}>Lignes</Text><Text style={{ fontSize: 20, fontWeight: '800', color: theme.primaryLime }}>{tLines}</Text></View>
            <View style={{ alignItems: 'center', gap: 2 }}><Text style={{ fontSize: 11, fontWeight: '600', color: colors.textTertiary, textTransform: 'uppercase' }}>Niveau</Text><Text style={{ fontSize: 20, fontWeight: '800', color: theme.primaryLime }}>{Math.floor(tLines / 5) + 1}</Text></View>
          </View>
          <View style={{ backgroundColor: '#0A140B', borderRadius: 8, padding: 2, borderWidth: 2, borderColor: theme.primaryLime + '30', width: cellSz * TETRIS_COLS + 4, position: 'relative' }}>
            {displayBoard.map((row, r) => <View key={r} style={{ flexDirection: 'row' }}>{row.map((cell, c) => <View key={c} style={[{ width: cellSz, height: cellSz, backgroundColor: '#111D13', borderWidth: 0.5, borderColor: '#1A2E1C' }, cell ? { backgroundColor: cell, borderColor: cell + '80', borderWidth: 1 } : {}]} />)}</View>)}
            {gameOver ? <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', borderRadius: 6, gap: 14 }}><Text style={{ fontSize: 28, fontWeight: '800', color: '#FFF', letterSpacing: 3 }}>GAME OVER</Text><Pressable style={{ backgroundColor: theme.primaryLime, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 }} onPress={restart}><Text style={{ fontSize: 15, fontWeight: '700', color: '#0D1B0F' }}>Rejouer</Text></Pressable></View> : null}
            {isPaused && !gameOver ? <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', borderRadius: 6 }}><Text style={{ fontSize: 28, fontWeight: '800', color: '#FFF', letterSpacing: 3 }}>PAUSE</Text></View> : null}
          </View>
          <View style={{ width: '100%', marginTop: 20, gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
              <Pressable style={[{ width: 72, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 }, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={moveLeft}><Ionicons name="arrow-back" size={28} color={colors.textPrimary} /></Pressable>
              <Pressable style={{ width: 72, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primaryLime }} onPress={hardDrop}><Ionicons name="arrow-down" size={28} color="#0D1B0F" /></Pressable>
              <Pressable style={[{ width: 72, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 }, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={moveRight}><Ionicons name="arrow-forward" size={28} color={colors.textPrimary} /></Pressable>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
              <Pressable style={[{ flex: 1, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 }, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={rotateCurrent}><Ionicons name="refresh" size={24} color={theme.primaryLime} /><Text style={{ fontSize: 10, fontWeight: '600', color: theme.primaryLime, marginTop: 2 }}>Rotation</Text></Pressable>
              <Pressable style={[{ flex: 1, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 }, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={moveDown}><Ionicons name="chevron-down" size={24} color={theme.primaryLime} /><Text style={{ fontSize: 10, fontWeight: '600', color: theme.primaryLime, marginTop: 2 }}>Descendre</Text></Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

// ---- MAIN GAMES SCREEN ----
export default function GamesScreen() {
  const insets = useSafeAreaInsets();
  const [activeGame, setActiveGame] = useState<GameType>('menu');
  const { addPoints, points, subscriptionTier } = useApp();
  const { showAlert } = useAlert();
  const { colors, isGlass } = useTheme();
  const { t } = useLanguage();

  const [screenDims, setScreenDims] = useState(() => Dimensions.get('window'));
  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setScreenDims(window));
    return () => sub?.remove();
  }, []);

  const bottomPad = isGlass ? insets.bottom + 120 : insets.bottom + 16;
  const gamesAccess = (subscriptionTier === 'elite' || subscriptionTier === 'expert') ? 5 : (subscriptionTier === 'premium' || subscriptionTier === 'pro') ? 3 : subscriptionTier === 'starter' ? 1 : 2;

  const gamesList = [
    { id: 'scramble' as GameType, name: 'Scramble', icon: 'text' as const, description: 'Trouvez le mot cache', color: theme.primaryLime, locked: false },
    { id: 'sudoku' as GameType, name: 'Sudoku', icon: 'grid' as const, description: 'Completez la grille', color: theme.vibrant.purple, locked: gamesAccess < 2 },
    { id: 'crossword' as GameType, name: 'Mots Croises', icon: 'apps' as const, description: 'Remplissez les mots', color: theme.vibrant.pink, locked: gamesAccess < 3 },
    { id: 'quiz' as GameType, name: 'Quiz WEECO LAB', icon: 'help-circle' as const, description: 'Testez vos connaissances', color: theme.vibrant.orange, locked: gamesAccess < 4 },
    { id: 'tetris' as GameType, name: 'Tetris', icon: 'game-controller' as const, description: 'Le classique des classiques', color: '#00BCD4', locked: gamesAccess < 5 },
  ];

  const handleWin = useCallback(() => { addPoints(1); }, [addPoints]);
  const handleSelectGame = useCallback((game: typeof gamesList[0]) => {
    if (game.locked) { showAlert(t('games.locked'), t('games.locked')); return; }
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setActiveGame(game.id);
  }, [showAlert, t]);

  if (activeGame === 'scramble') return <ScrambleGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'sudoku') return <SudokuGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'crossword') return <CrosswordGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'quiz') return <QuizGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;
  if (activeGame === 'tetris') return <TetrisGame onWin={handleWin} onBack={() => setActiveGame('menu')} />;

  // Calculate card width for 2-column grid
  const gridPadding = 16;
  const gridGap = 14;
  const cardWidth = Math.floor((screenDims.width - gridPadding * 2 - gridGap) / 2);

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={menuStyles.container}>
        <WeecoLabBanner />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: bottomPad }} showsVerticalScrollIndicator={false}>
          <NeuCard style={menuStyles.headerCard} elevated>
            <View style={[menuStyles.brainIcon, { backgroundColor: colors.surfaceTinted, borderColor: theme.primary + '25' }]}>
              <MaterialCommunityIcons name="brain" size={40} color={theme.primaryLime} />
            </View>
            <Text style={[menuStyles.title, { color: colors.textPrimary }]}>{t('games.title')}</Text>
            <Text style={[menuStyles.subtitle, { color: colors.textSecondary }]}>{t('games.subtitle')}</Text>
            <View style={menuStyles.pointsBanner}>
              <Ionicons name="star" size={18} color={theme.gold} />
              <Text style={menuStyles.pointsBannerText}>{points} {t('games.pointsAccumulated')}</Text>
            </View>
          </NeuCard>

          {/* Fixed 2-column grid layout */}
          <View style={[menuStyles.gamesGrid, { paddingHorizontal: gridPadding }]}>
            {gamesList.map((game) => (
              <Pressable key={game.id} onPress={() => handleSelectGame(game)} style={[{ width: cardWidth }, game.locked && { opacity: 0.5 }]}>
                <NeuCard style={menuStyles.gameCard}>
                  {game.locked ? (
                    <View style={[menuStyles.gameIconCircle, { backgroundColor: colors.border }]}><Ionicons name="lock-closed" size={28} color={colors.textTertiary} /></View>
                  ) : (
                    <View style={[menuStyles.gameIconCircle, { backgroundColor: game.color + '20' }]}><Ionicons name={game.icon} size={28} color={game.color} /></View>
                  )}
                  <Text style={[menuStyles.gameCardName, { color: game.locked ? colors.textTertiary : colors.textPrimary }]}>{game.name}</Text>
                  <Text style={[menuStyles.gameCardDesc, { color: colors.textSecondary }]} numberOfLines={2}>{game.locked ? t('games.locked') : game.description}</Text>
                  {!game.locked ? (
                    <LinearGradient colors={['#4CAF50', theme.primaryLime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={menuStyles.playBadge}>
                      <Ionicons name="play" size={12} color="#0D1B0F" />
                      <Text style={menuStyles.playBadgeText}>{t('games.play')}</Text>
                    </LinearGradient>
                  ) : null}
                </NeuCard>
              </Pressable>
            ))}
          </View>

          <NeuCard style={menuStyles.pointsInfoCard}>
            <Text style={[menuStyles.pointsInfoTitle, { color: colors.textPrimary }]}>{t('games.howToEarn')}</Text>
            {[
              { icon: 'trophy' as const, color: theme.gold, text: t('games.winGame') },
              { icon: 'create' as const, color: theme.primaryLime, text: t('games.publishPost') },
              { icon: 'heart' as const, color: theme.heartRed, text: t('games.receiveLike') },
              { icon: 'share-social' as const, color: theme.secondary, text: t('games.shareApp') },
            ].map((item, i) => (
              <View key={i} style={menuStyles.pointsInfoItem}>
                <View style={[menuStyles.pointsInfoIconBg, { backgroundColor: item.color + '20' }]}><Ionicons name={item.icon} size={16} color={item.color} /></View>
                <Text style={[menuStyles.pointsInfoText, { color: colors.textSecondary }]}>{item.text}</Text>
              </View>
            ))}
          </NeuCard>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

// Shared game styles
const gs = StyleSheet.create({
  gameContainer: { flex: 1 },
  gameHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  gameBackBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  gameTitle: { fontSize: 18, fontWeight: '700' },
  gameScore: { fontSize: 14, fontWeight: '600', color: theme.primaryLime },
  card: { borderRadius: 22, padding: 24 },
  hint: { fontSize: 14, marginBottom: 20, textAlign: 'center' },
  input: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18, fontWeight: '700', textAlign: 'center', letterSpacing: 2, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  checkButton: { borderRadius: 14, overflow: 'hidden', marginTop: 20 },
  checkButtonGradient: { paddingVertical: 14, alignItems: 'center' },
  checkButtonText: { fontSize: 16, fontWeight: '700', color: '#0D1B0F' },
  feedback: { textAlign: 'center', fontSize: 15, fontWeight: '700', marginTop: 10 },
  feedbackSuccess: { color: theme.primaryLime },
  feedbackError: { color: theme.error },
  scrambleLetters: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 24 },
  scrambleLetter: { width: 44, height: 48, backgroundColor: theme.primaryLime + '15', borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: theme.primaryLime + '40' },
  scrambleLetterText: { fontSize: 20, fontWeight: '800', color: theme.primaryLime },
});

// Menu styles
const menuStyles = StyleSheet.create({
  container: { flex: 1 },
  headerCard: { alignItems: 'center' as const, paddingTop: 28, paddingBottom: 32, marginHorizontal: 16, marginTop: 14, borderRadius: 28 },
  brainIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 2 },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 4 },
  pointsBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.gold + '12', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginTop: 12, gap: 6 },
  pointsBannerText: { fontSize: 14, fontWeight: '700', color: theme.gold },
  gamesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 22 },
  gameCard: { borderRadius: 26, padding: 20, alignItems: 'center' },
  gameIconCircle: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  gameCardName: { fontSize: 15, fontWeight: '700', marginBottom: 4, textAlign: 'center' },
  gameCardDesc: { fontSize: 12, textAlign: 'center', minHeight: 32 },
  playBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6, marginTop: 10, gap: 4 },
  playBadgeText: { fontSize: 12, fontWeight: '700', color: '#0D1B0F' },
  pointsInfoCard: { marginHorizontal: 16, marginTop: 22, marginBottom: 16, borderRadius: 26, padding: 22 },
  pointsInfoTitle: { fontSize: 16, fontWeight: '700', marginBottom: 14 },
  pointsInfoItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  pointsInfoIconBg: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pointsInfoText: { fontSize: 14, fontWeight: '500' },
});
