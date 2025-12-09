

export interface DailyTask {
  id: string;
  description: string;
  completed: boolean;
}

export interface Phase {
  phaseName: string;
  description: string;
  durationDays: number;
}

export interface Blueprint {
  emoji?: string;
  phasedPlan: Phase[];
  alternativeBehaviors: string[];
  dailyMicroTasks: string[];
}

export interface AchievementBadge {
  dateEarned: string; // ISO Date string
  habitName: string;
  streakCount: number;
  imageUrl: string;
}

export interface Habit {
  id: string;
  title: string;
  emoji?: string; // Icon representing the habit
  createdAt: string; // ISO Date string
  lastCheckInDate: string | null; // ISO Date string (YYYY-MM-DD)
  streak: number;
  bestStreak: number;
  isCompleted: boolean; // True if ever reached 21 days
  history: string[]; // Array of YYYY-MM-DD
  blueprint?: Blueprint;
  badges: AchievementBadge[];
  failureReason?: string; // Last known reason/context for failure
  failureSupportMessage?: string; // AI message after a reset
}

export type ViewState = 'dashboard' | 'create' | 'detail' | 'loading';

export type Language = 'en' | 'ja' | 'zh';

export const TRANSLATIONS = {
  en: {
    myHabits: "My Habits",
    createHabit: "New Goal",
    streak: "Streak",
    days: "days",
    checkIn: "Check In!",
    checkedIn: "Done!",
    blueprint: "Behavior Blueprint",
    resetTitle: "Oh no! Streak Broken",
    resetDesc: "Don't worry. Habits are hard. Here is some advice:",
    restart: "Restart Journey",
    loadingBlueprint: "Designing your plan...",
    loadingBadge: "Forging your medal...",
    loadingSupport: "Analyzing...",
    badgeEarned: "Achievement Unlocked!",
    share: "Share Badge",
    continue: "Continue",
    habitTitlePlaceholder: "e.g., Drink 2L water, Read 10 pages...",
    debugMode: "Debug Mode: Date overridden",
    phases: "Phased Plan",
    alternatives: "Alternatives",
    microTasks: "Micro Tasks",
    habitNameLabel: "Habit Name",
    aiPowerTitle: "AI Power",
    aiPowerDesc: "Create this habit and Gemini will instantly generate a 21-day behavioral blueprint tailored just for you.",
    startJourney: "Start your journey.",
    poweredBy: "Powered by Gemini AI",
    milestoneReached: "21 Day Milestone Reached!",
    badgesHeader: "Badges",
    getAdvice: "Get AI Advice",
    phaseLabel: "Phase",
    deleteHabit: "Delete Habit",
    confirmDelete: "Are you sure you want to delete this habit?",
    goalsTab: "Goals",
    badgesTab: "Badges",
    badgeWall: "Badge Wall",
    noBadges: "No badges yet. Keep going!",
    earnedOn: "Earned on",
    close: "Close"
  },
  ja: {
    myHabits: "マイ習慣",
    createHabit: "新しい目標",
    streak: "ストリーク",
    days: "日",
    checkIn: "チェックイン",
    checkedIn: "完了！",
    blueprint: "行動変容ブループリント",
    resetTitle: "ああっ！ストリークが...",
    resetDesc: "大丈夫です。習慣化は難しいものです。アドバイスです：",
    restart: "再出発する",
    loadingBlueprint: "プランを作成中...",
    loadingBadge: "メダルを作成中...",
    loadingSupport: "分析中...",
    badgeEarned: "実績解除！",
    share: "共有する",
    continue: "続ける",
    habitTitlePlaceholder: "例：水を2L飲む、本を10ページ読む...",
    debugMode: "デバッグモード：日付変更中",
    phases: "段階的計画",
    alternatives: "代替行動",
    microTasks: "マイクロタスク",
    habitNameLabel: "習慣名",
    aiPowerTitle: "AIパワー",
    aiPowerDesc: "この習慣を作成すると、Geminiがあなたに合わせた21日間の行動変容ブループリントを即座に生成します。",
    startJourney: "旅を始めましょう。",
    poweredBy: "Powered by Gemini AI",
    milestoneReached: "21日間のマイルストーン達成！",
    badgesHeader: "バッジ",
    getAdvice: "AIのアドバイスを聞く",
    phaseLabel: "フェーズ",
    deleteHabit: "習慣を削除",
    confirmDelete: "本当にこの習慣を削除しますか？",
    goalsTab: "目標",
    badgesTab: "バッジ",
    badgeWall: "バッジ一覧",
    noBadges: "まだバッジがありません。頑張りましょう！",
    earnedOn: "取得日",
    close: "閉じる"
  },
  zh: {
    myHabits: "我的习惯",
    createHabit: "新建目标",
    streak: "连胜",
    days: "天",
    checkIn: "打卡",
    checkedIn: "已完成",
    blueprint: "行为改变蓝图",
    resetTitle: "哎呀！连胜中断",
    resetDesc: "没关系，养成习惯很难。这里有一些建议：",
    restart: "重新开始",
    loadingBlueprint: "正在规划方案...",
    loadingBadge: "正在铸造徽章...",
    loadingSupport: "正在分析心理...",
    badgeEarned: "获得成就！",
    share: "分享徽章",
    continue: "继续",
    habitTitlePlaceholder: "例如：喝2升水，读10页书...",
    debugMode: "调试模式：日期已覆盖",
    phases: "阶段计划",
    alternatives: "替代行为",
    microTasks: "每日微任务",
    habitNameLabel: "习惯名称",
    aiPowerTitle: "AI 赋能",
    aiPowerDesc: "创建此习惯，Gemini 将立即为您生成量身定制的 21 天行为蓝图。",
    startJourney: "开始你的旅程。",
    poweredBy: "由 Gemini AI 提供支持",
    milestoneReached: "达成 21 天里程碑！",
    badgesHeader: "徽章",
    getAdvice: "获取 AI 建议",
    phaseLabel: "阶段",
    deleteHabit: "删除习惯",
    confirmDelete: "确定要删除这个习惯吗？",
    goalsTab: "目标",
    badgesTab: "勋章",
    badgeWall: "勋章墙",
    noBadges: "暂无勋章，继续加油！",
    earnedOn: "获得于",
    close: "关闭"
  }
};