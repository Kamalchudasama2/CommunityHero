import React, { useState } from "react";
import { 
  Trophy, 
  Crown, 
  Medal, 
  Award, 
  TrendingUp, 
  Star, 
  CheckCircle2, 
  User, 
  Shield, 
  Search, 
  Flame, 
  Zap, 
  ArrowUp, 
  Target, 
  Sparkles,
  ThumbsUp,
  UserCheck,
  ChevronRight,
  ShieldAlert,
  Sparkle
} from "lucide-react";
import { UserProfile } from "../types";

interface LeaderboardProps {
  currentUser: UserProfile;
  allUsers: UserProfile[];
}

export default function Leaderboard({ currentUser, allUsers }: LeaderboardProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  // Blend in the current logged-in user dynamically into the leaderboard 
  // if they are not already returned by the server, to ensure instant local visual feedback
  const mergedUsers = React.useMemo(() => {
    const list = [...allUsers];
    const userIndex = list.findIndex(u => u.id === currentUser.id || u.email?.toLowerCase() === currentUser.email?.toLowerCase());
    
    if (userIndex !== -1) {
      list[userIndex] = {
        ...list[userIndex],
        name: currentUser.name,
        email: currentUser.email,
        points: currentUser.points,
        badges: currentUser.badges || list[userIndex].badges,
        solvedCount: currentUser.solvedCount ?? list[userIndex].solvedCount,
        reportedCount: currentUser.reportedCount ?? list[userIndex].reportedCount,
        role: currentUser.role
      };
    } else {
      list.push(currentUser);
    }
    
    // Sort descending by points
    return list.sort((a, b) => b.points - a.points);
  }, [allUsers, currentUser]);

  // Filtered users list based on search bar
  const filteredUsers = mergedUsers.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Top 3 for the elegant podium
  const topThree = mergedUsers.slice(0, 3);
  // Remaining users for the scrollable list
  const remainingUsers = filteredUsers;

  // Level & Tier thresholds mapping
  const getTierInfo = (points: number) => {
    if (points >= 750) {
      return {
        tierName: "Civic Paragon",
        color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
        progress: 100,
        nextTier: "MAX LEVEL",
        pointsNeeded: 0
      };
    } else if (points >= 400) {
      return {
        tierName: "Gold Protector",
        color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20",
        progress: Math.round(((points - 400) / (750 - 400)) * 100),
        nextTier: "Civic Paragon",
        pointsNeeded: 750 - points
      };
    } else if (points >= 150) {
      return {
        tierName: "Silver Guardian",
        color: "text-slate-400 bg-slate-400/10 border-slate-400/20",
        progress: Math.round(((points - 150) / (400 - 150)) * 100),
        nextTier: "Gold Protector",
        pointsNeeded: 400 - points
      };
    } else {
      return {
        tierName: "Bronze Sentinel",
        color: "text-amber-700 bg-amber-700/10 border-amber-700/20",
        progress: Math.round((points / 150) * 100),
        nextTier: "Silver Guardian",
        pointsNeeded: 150 - points
      };
    }
  };

  const currentTier = getTierInfo(currentUser.points);

  // Badge icons mapping based on strings
  const getBadgeIcon = (badge: string) => {
    const b = badge.toLowerCase();
    if (b.includes("fix") || b.includes("hero")) return <Zap className="w-3.5 h-3.5 text-yellow-500" />;
    if (b.includes("patrol") || b.includes("pothole")) return <TrendingUp className="w-3.5 h-3.5 text-blue-500" />;
    if (b.includes("verify") || b.includes("elite")) return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
    if (b.includes("spam") || b.includes("shield")) return <Shield className="w-3.5 h-3.5 text-purple-500" />;
    if (b.includes("leader") || b.includes("sla")) return <Crown className="w-3.5 h-3.5 text-amber-500" />;
    return <Star className="w-3.5 h-3.5 text-slate-400" />;
  };

  // Static gamified community quests for user engagement
  const activeQuests = [
    {
      id: "q-1",
      title: "Pothole Sentinel Patrol",
      description: "Verify or file 2 reports related to pothole hazards",
      reward: "+40 Karma XP",
      icon: <Flame className="w-4 h-4 text-orange-500" />,
      progress: 50, // simulated progress
      completed: false
    },
    {
      id: "q-2",
      title: "Trust Guardian Synergy",
      description: "Perform 3 community verifications on outstanding street hazards",
      reward: "+20 Karma XP",
      icon: <ThumbsUp className="w-4 h-4 text-emerald-500" />,
      progress: 100,
      completed: true
    },
    {
      id: "q-3",
      title: "Duplicate Decimator",
      description: "Flag and successfully link any redundant civic complaint",
      reward: "+30 Karma XP",
      icon: <ShieldAlert className="w-4 h-4 text-purple-500" />,
      progress: 0,
      completed: false
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* HEADER SUMMARY PANEL */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-100 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/25 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider">
                Gamification Engine v2.4
              </span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                Live Standings Active
              </span>
            </div>
            <h2 className="text-2xl font-bold font-display tracking-tight text-white flex items-center gap-2">
              <Trophy className="w-7 h-7 text-yellow-400 animate-bounce" style={{ animationDuration: "3s" }} />
              Bengaluru Karma Leaderboard
            </h2>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              Every citizen verification and valid report earns <strong>Karma Points (XP)</strong>. Earn points to rise in regional standing, unlock public authority credentials, and fast-track municipal action.
            </p>
          </div>

          {/* User's active score summary card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4.5 min-w-[240px] flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Your Standing</p>
                <p className="text-md font-bold text-white mt-0.5">{currentUser.name}</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${currentTier.color}`}>
                {currentTier.tierName}
              </span>
            </div>

            <div className="mt-4 space-y-1">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-400">XP Progress:</span>
                <span className="text-emerald-400 font-bold">{currentUser.points} / {currentTier.pointsNeeded ? currentUser.points + currentTier.pointsNeeded : "MAX"} XP</span>
              </div>
              <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${currentTier.progress}%` }}></div>
              </div>
              {currentTier.pointsNeeded > 0 && (
                <p className="text-[9px] text-slate-500 text-right font-mono italic">
                  *Need {currentTier.pointsNeeded} XP for {currentTier.nextTier}
                </p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* HERO PODIUM (TOP 3 PLAYERS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-4">
        
        {/* 2nd Place */}
        {topThree[1] && (
          <div className="order-2 md:order-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition text-center relative flex flex-col justify-between min-h-[220px]">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-slate-100 border border-slate-300 text-slate-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-xs shadow-md">
              <Medal className="w-4 h-4 text-slate-400" />
            </div>
            
            <div className="space-y-2 mt-2">
              <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center text-slate-600 font-bold text-md font-mono relative">
                {topThree[1].name.split(" ").map(n => n[0]).join("")}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-200 border border-white flex items-center justify-center text-[10px] font-bold text-slate-700 shadow-sm">2</div>
              </div>
              
              <div>
                <h4 className="font-bold text-slate-800 text-sm truncate">{topThree[1].name}</h4>
                <p className="text-[10px] text-slate-400 truncate">{topThree[1].email}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs font-mono">
              <div className="text-left">
                <span className="block text-[9px] text-slate-400 uppercase">Karma Score</span>
                <span className="font-bold text-slate-700">{topThree[1].points} Pts</span>
              </div>
              <div className="text-right">
                <span className="block text-[9px] text-slate-400 uppercase">Solved</span>
                <span className="font-bold text-slate-700">{topThree[1].solvedCount ?? 0}</span>
              </div>
            </div>
          </div>
        )}

        {/* 1st Place */}
        {topThree[0] && (
          <div className="order-1 md:order-2 bg-gradient-to-b from-blue-50 to-white border-2 border-amber-300 rounded-2xl p-6 shadow-md hover:shadow-lg transition text-center relative flex flex-col justify-between min-h-[250px] transform md:-translate-y-2">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-amber-400 border border-amber-500 text-slate-900 rounded-full w-10 h-10 flex items-center justify-center font-bold text-xs shadow-md animate-pulse">
              <Crown className="w-5 h-5 text-amber-950" />
            </div>
            
            <div className="space-y-2 mt-4">
              <div className="w-16 h-16 rounded-full bg-amber-100 border-2 border-amber-400 mx-auto flex items-center justify-center text-amber-800 font-extrabold text-lg font-mono relative shadow-inner">
                {topThree[0].name.split(" ").map(n => n[0]).join("")}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center text-[11px] font-bold text-amber-950 shadow-sm">1</div>
              </div>
              
              <div>
                <h4 className="font-bold text-slate-900 text-base flex items-center justify-center gap-1">
                  {topThree[0].name}
                  <Sparkle className="w-4 h-4 text-amber-500 animate-spin-slow" />
                </h4>
                <p className="text-[11px] text-slate-500 truncate">{topThree[0].email}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-amber-100 flex justify-between items-center text-xs font-mono">
              <div className="text-left">
                <span className="block text-[9px] text-amber-700 uppercase font-bold">Top Leader</span>
                <span className="font-extrabold text-blue-800 text-sm">{topThree[0].points} Pts</span>
              </div>
              <div className="text-right">
                <span className="block text-[9px] text-slate-400 uppercase">Solved</span>
                <span className="font-bold text-slate-800">{topThree[0].solvedCount ?? 0}</span>
              </div>
            </div>
          </div>
        )}

        {/* 3rd Place */}
        {topThree[2] && (
          <div className="order-3 md:order-3 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition text-center relative flex flex-col justify-between min-h-[220px]">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-50 border border-amber-200 text-amber-800 rounded-full w-8 h-8 flex items-center justify-center font-bold text-xs shadow-md">
              <Medal className="w-4 h-4 text-amber-700" />
            </div>
            
            <div className="space-y-2 mt-2">
              <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center text-slate-600 font-bold text-md font-mono relative">
                {topThree[2].name.split(" ").map(n => n[0]).join("")}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-200 border border-white flex items-center justify-center text-[10px] font-bold text-amber-800 shadow-sm">3</div>
              </div>
              
              <div>
                <h4 className="font-bold text-slate-800 text-sm truncate">{topThree[2].name}</h4>
                <p className="text-[10px] text-slate-400 truncate">{topThree[2].email}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs font-mono">
              <div className="text-left">
                <span className="block text-[9px] text-slate-400 uppercase">Karma Score</span>
                <span className="font-bold text-slate-700">{topThree[2].points} Pts</span>
              </div>
              <div className="text-right">
                <span className="block text-[9px] text-slate-400 uppercase">Solved</span>
                <span className="font-bold text-slate-700">{topThree[2].solvedCount ?? 0}</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* SEARCH BAR & SCROLLABLE PLAYER STANDINGS TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* PLAYER LIST (LG:COL-SPAN-8) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col min-h-[400px]">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-5 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold font-display text-slate-900">Community Standings</h3>
              <p className="text-xs text-slate-500">Ranking of verified citizens & civil responders</p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search citizen or role..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:border-blue-500 transition font-medium"
              />
            </div>
          </div>

          {/* Leaderboard Table Grid */}
          <div className="flex-1 overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">
                  <th className="py-3 px-2 text-center w-12">Rank</th>
                  <th className="py-3 px-3">Citizen</th>
                  <th className="py-3 px-3 text-center">Role / Level</th>
                  <th className="py-3 px-3 text-right">XP Points</th>
                  <th className="py-3 px-3 text-center">Unlocks</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {remainingUsers.map((user, idx) => {
                  const globalRank = mergedUsers.findIndex(u => u.id === user.id) + 1;
                  const isCurrent = user.id === currentUser.id || user.email?.toLowerCase() === currentUser.email?.toLowerCase();
                  const userTier = getTierInfo(user.points);

                  return (
                    <tr 
                      key={user.id} 
                      className={`group transition hover:bg-slate-50/50 ${
                        isCurrent 
                          ? "bg-emerald-50/40 border-y border-emerald-100" 
                          : ""
                      }`}
                    >
                      {/* Rank Column */}
                      <td className="py-3 px-2 text-center">
                        <span className={`font-mono font-bold text-xs ${
                          globalRank === 1 ? "text-amber-500" :
                          globalRank === 2 ? "text-slate-500" :
                          globalRank === 3 ? "text-amber-700" :
                          "text-slate-400"
                        }`}>
                          #{globalRank}
                        </span>
                      </td>

                      {/* Citizen Column */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                            isCurrent ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}>
                            {user.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 flex items-center gap-1 truncate">
                              {user.name}
                              {isCurrent && (
                                <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded text-[8px] font-bold font-mono">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role Level Column */}
                      <td className="py-3 px-3 text-center">
                        <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded-full font-bold uppercase font-mono tracking-wider">
                          {user.role}
                        </span>
                        <span className="block text-[9px] text-slate-400 mt-0.5 font-semibold font-mono">
                          {userTier.tierName}
                        </span>
                      </td>

                      {/* XP Points Column */}
                      <td className="py-3 px-3 text-right">
                        <span className="font-mono font-extrabold text-slate-800 text-xs">
                          {user.points} XP
                        </span>
                        <span className="block text-[9px] text-slate-400 font-mono">
                          {user.solvedCount ?? 0} resolved
                        </span>
                      </td>

                      {/* Badges Column */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {(user.badges || []).slice(0, 2).map((badge, bIdx) => (
                            <div 
                              key={bIdx} 
                              title={badge} 
                              className="w-5 h-5 rounded bg-slate-50 border border-slate-200 flex items-center justify-center cursor-help"
                            >
                              {getBadgeIcon(badge)}
                            </div>
                          ))}
                          {(user.badges || []).length > 2 && (
                            <span className="text-[9px] font-bold text-slate-400 font-mono">
                              +{(user.badges || []).length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Action Column */}
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="px-2.5 py-1 hover:bg-blue-50 text-blue-600 hover:text-blue-700 rounded-lg text-[10px] font-bold transition font-mono uppercase flex items-center gap-0.5 ml-auto border border-slate-100 hover:border-blue-200"
                        >
                          Profile
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>

        {/* REPUTATION MILESTONES & ACTIVE QUESTS (LG:COL-SPAN-4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* ACTIVE QUESTS ENGINE */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-md font-bold font-display text-slate-900 flex items-center gap-1.5">
                <Target className="w-5 h-5 text-blue-500" />
                Your Civic Quests
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Complete daily tasks to unlock additional Karma XP</p>
            </div>

            <div className="space-y-3">
              {activeQuests.map((quest) => (
                <div 
                  key={quest.id} 
                  className={`border rounded-2xl p-3.5 space-y-2 transition ${
                    quest.completed 
                      ? "bg-emerald-50/20 border-emerald-100" 
                      : "bg-slate-50/50 border-slate-150"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-white border border-slate-200 rounded-lg shadow-sm">
                        {quest.icon}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 leading-snug">{quest.title}</h4>
                        <span className="text-[9px] text-slate-400 leading-normal">{quest.description}</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono font-bold shrink-0 px-2 py-0.5 rounded ${
                      quest.completed 
                        ? "bg-emerald-100 text-emerald-800" 
                        : "bg-blue-100 text-blue-800"
                    }`}>
                      {quest.reward}
                    </span>
                  </div>

                  <div className="pt-1.5 space-y-1">
                    <div className="flex justify-between text-[9px] font-mono text-slate-400">
                      <span>Status: {quest.completed ? "Verified Complete" : "In Progress"}</span>
                      <span>{quest.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-200/60 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          quest.completed ? "bg-emerald-500" : "bg-blue-500"
                        }`} 
                        style={{ width: `${quest.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RANK BADGES GLOSSARY / INSTRUCTIONS */}
          <div className="bg-slate-950 text-slate-100 rounded-3xl p-5 border border-slate-800 space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none"></div>
            
            <div>
              <h3 className="text-sm font-bold font-display text-white flex items-center gap-1.5 uppercase tracking-wider font-mono">
                🎖️ Reputation Badges
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Achieve milestones to collect prestige titles</p>
            </div>

            <div className="space-y-3 font-mono text-[10px]">
              <div className="flex items-start gap-2.5 p-2 bg-slate-900 rounded-xl border border-slate-850">
                <Crown className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Civic Leader</p>
                  <p className="text-[9px] text-slate-400">Awarded for resolving high severity SLA complaints.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2 bg-slate-900 rounded-xl border border-slate-850">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Elite Verifier</p>
                  <p className="text-[9px] text-slate-400">Awarded for logging 10+ validated upvotes on map pins.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2 bg-slate-900 rounded-xl border border-slate-850">
                <Zap className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Super Fixer / Pothole Patrol</p>
                  <p className="text-[9px] text-slate-400">Field response specialists with high compliance ratings.</p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* USER DETAIL INTERACTIVE MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-extrabold text-base shadow-sm">
                  {selectedUser.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{selectedUser.name}</h4>
                  <p className="text-[11px] text-slate-500 font-mono">{selectedUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 grid grid-cols-3 gap-3 text-center text-xs font-mono">
              <div>
                <span className="block text-[9px] text-slate-400 uppercase">Score</span>
                <span className="font-extrabold text-blue-600 text-sm">{selectedUser.points} XP</span>
              </div>
              <div>
                <span className="block text-[9px] text-slate-400 uppercase">Solved</span>
                <span className="font-extrabold text-slate-800 text-sm">{selectedUser.solvedCount ?? 0}</span>
              </div>
              <div>
                <span className="block text-[9px] text-slate-400 uppercase">Reported</span>
                <span className="font-extrabold text-slate-800 text-sm">{selectedUser.reportedCount ?? 0}</span>
              </div>
            </div>

            {/* Badges showcase in detail card */}
            <div className="space-y-2">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Unlocked Badges</h5>
              <div className="flex flex-wrap gap-2">
                {(selectedUser.badges || []).length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No badges unlocked yet.</p>
                ) : (
                  (selectedUser.badges || []).map((badge, bIdx) => (
                    <div 
                      key={bIdx} 
                      className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-700 font-medium font-mono shadow-sm"
                    >
                      {getBadgeIcon(badge)}
                      <span>{badge}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 text-xs font-bold transition font-mono uppercase cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
