import React, { useState, useEffect } from 'react';

const App = () => {
  const [username, setUsername] = useState('');
  const [userData, setUserData] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [recentContests, setRecentContests] = useState([]);
  const [ratingHistory, setRatingHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUserData = async (handle) => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch user info
      const userResponse = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
      const userResult = await userResponse.json();
      
      if (userResult.status !== 'OK') {
        throw new Error('User not found');
      }
      
      // Fetch user submissions
      const submissionResponse = await fetch(`https://codeforces.com/api/user.status?handle=${handle}`);
      const submissionResult = await submissionResponse.json();
      
      if (submissionResult.status !== 'OK') {
        throw new Error('Could not fetch submissions');
      }
      
      // Fetch user rating history
      const ratingResponse = await fetch(`https://codeforces.com/api/user.rating?handle=${handle}`);
      const ratingResult = await ratingResponse.json();
      
      if (ratingResult.status === 'OK') {
        setRatingHistory(ratingResult.result);
        
// Process recent contests (last 10)
        const recentContestData = ratingResult.result
          .slice(-10)
          .reverse()
          .map(contest => ({
            ...contest,
            ratingChange: contest.newRating - contest.oldRating
          }));
        setRecentContests(recentContestData);
      } else {
        setRatingHistory([]);
        setRecentContests([]);
      }
      
      setUserData(userResult.result[0]);
      
      // Process submissions
      const acceptedSubmissions = submissionResult.result.filter(sub => sub.verdict === 'OK');
      const uniqueProblems = new Map();
      
      acceptedSubmissions.forEach(sub => {
        const problemKey = `${sub.problem.contestId}-${sub.problem.index}`;
        if (!uniqueProblems.has(problemKey)) {
          uniqueProblems.set(problemKey, {
            ...sub.problem,
            submissionTime: sub.creationTimeSeconds
          });
        }
      });
      
      const problems = Array.from(uniqueProblems.values());
      
      // Calculate statistics
      const stats = calculateStats(problems);
      setUserStats(stats);
      
      // Get recent submissions (last 10 unique problems)
      const recentProblems = problems
        .sort((a, b) => b.submissionTime - a.submissionTime)
        .slice(0, 10);
      setRecentSubmissions(recentProblems);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (problems) => {
    const difficultyCount = { easy: 0, medium: 0, hard: 0 };
    const topicCount = {};
    const ratingCount = {};
    
    problems.forEach(problem => {
      // Categorize by difficulty based on rating
      if (problem.rating) {
        if (problem.rating <= 1200) {
          difficultyCount.easy++;
        } else if (problem.rating <= 1800) {
          difficultyCount.medium++;
        } else {
          difficultyCount.hard++;
        }
        
        // Count by rating ranges
        const ratingRange = Math.floor(problem.rating / 100) * 100;
        ratingCount[ratingRange] = (ratingCount[ratingRange] || 0) + 1;
      }
      
      // Count by topics
      if (problem.tags) {
        problem.tags.forEach(tag => {
          topicCount[tag] = (topicCount[tag] || 0) + 1;
        });
      }
    });
    
    return {
      totalProblems: problems.length,
      difficultyCount,
      topicCount,
      ratingCount
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      fetchUserData(username.trim());
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

const formatDateTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }).replace(',', '');
  };

const RatingGraph = ({ ratingHistory }) => {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    
    if (!ratingHistory || ratingHistory.length === 0) {
      return <div className="text-gray-500 text-center py-8">No rating history available</div>;
    }

    const width = 600;
    const height = 300;
    const padding = 50;
    
    const minRating = Math.min(...ratingHistory.map(r => r.newRating)) - 100;
    const maxRating = Math.max(...ratingHistory.map(r => r.newRating)) + 100;
    
    const xScale = (index) => padding + (index * (width - 2 * padding)) / (ratingHistory.length - 1);
    const yScale = (rating) => height - padding - ((rating - minRating) * (height - 2 * padding)) / (maxRating - minRating);
    
    const pathData = ratingHistory.map((contest, index) => {
      const x = xScale(index);
      const y = yScale(contest.newRating);
      return index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    }).join(' ');
    
    return (
      <div className="flex justify-center mb-6">
        <svg width={width} height={height}>
          {/* Grid lines */}
          {[...Array(5)].map((_, i) => {
            const y = padding + (i * (height - 2 * padding)) / 4;
            const rating = Math.round(maxRating - (i * (maxRating - minRating)) / 4);
            return (
              <g key={i}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#e0e0e0" strokeWidth="1" />
                <text x={padding - 5} y={y + 5} fontSize="12" fill="#666" textAnchor="end">{rating}</text>
              </g>
            );
          })}
          
          {/* Rating line */}
          <path d={pathData} stroke="#4CAF50" strokeWidth="2" fill="none" />
          
          {/* Rating points with hover area */}
          {ratingHistory.map((contest, index) => {
            const x = xScale(index);
            const y = yScale(contest.newRating);
            const ratingChange = contest.newRating - contest.oldRating;
            const isPositive = ratingChange >= 0;
            const isHovered = hoveredIndex === index;
            
            return (
              <g key={index}>
                {/* Invisible larger hover area */}
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
                
                {/* Visible point */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? "5" : "4"}
                  fill={isPositive ? '#4CAF50' : '#f44336'}
                  stroke="white"
                  strokeWidth="2"
                  className="pointer-events-none transition-all duration-150"
                  style={{
                    filter: isHovered ? 'drop-shadow(0 0 6px rgba(0,0,0,0.3))' : 'none'
                  }}
                />
                
                {/* Rating change label above point - only show on hover */}
                {isHovered && (
                  <text
                    x={x}
                    y={y - 15}
                    fontSize="11"
                    fill={isPositive ? '#4CAF50' : '#f44336'}
                    textAnchor="middle"
                    fontWeight="bold"
                    className="pointer-events-none"
                  >
                    {isPositive ? '+' : ''}{ratingChange}
                  </text>
                )}
                
                {/* Final rating label below point - only show on hover */}
                {isHovered && (
                  <text
                    x={x}
                    y={y + 20}
                    fontSize="10"
                    fill="#666"
                    textAnchor="middle"
                    className="pointer-events-none"
                  >
                    {contest.newRating}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">📊 Codeforces Analyzer</h1>
          <p className="text-gray-600">Analyze your Codeforces performance without login</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-4 max-w-md mx-auto">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter Codeforces username"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
              disabled={loading}
            />
            <button 
              type="submit" 
              disabled={loading || !username.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </form>

        {error && (
          <div className="max-w-md mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            ❌ {error}
          </div>
        )}

        {userData && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{userData.handle}</h2>
              <div className="flex justify-center items-center gap-6 text-sm">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">{userData.rank || 'Unrated'}</span>
                <span className="text-gray-600">Rating: <span className="font-semibold">{userData.rating || 'N/A'}</span></span>
                <span className="text-gray-600">Max Rating: <span className="font-semibold">{userData.maxRating || 'N/A'}</span></span>
              </div>
            </div>

            {userStats && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Problems Solved</h3>
                  <div className="text-3xl font-bold text-blue-600 mb-4">{userStats.totalProblems}</div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">Easy (≤1200)</span>
                        <span className="text-sm font-semibold text-green-600">{userStats.difficultyCount.easy}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                          style={{width: `${(userStats.difficultyCount.easy / userStats.totalProblems) * 100}%`}}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">Medium (1201-1800)</span>
                        <span className="text-sm font-semibold text-yellow-600">{userStats.difficultyCount.medium}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-500 h-2 rounded-full transition-all duration-300" 
                          style={{width: `${(userStats.difficultyCount.medium / userStats.totalProblems) * 100}%`}}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">Hard (>1800)</span>
                        <span className="text-sm font-semibold text-red-600">{userStats.difficultyCount.hard}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-red-500 h-2 rounded-full transition-all duration-300" 
                          style={{width: `${(userStats.difficultyCount.hard / userStats.totalProblems) * 100}%`}}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">🎯 Top Topics</h3>
                  <div className="space-y-2">
                    {Object.entries(userStats.topicCount)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 10)
                      .map(([topic, count]) => (
                        <div key={topic} className="flex justify-between items-center p-2 bg-white rounded-lg">
                          <span className="text-sm font-medium text-gray-700 capitalize">{topic.replace(/([A-Z])/g, ' $1').trim()}</span>
                          <span className="text-sm font-semibold text-green-600 bg-green-100 px-2 py-1 rounded">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">⭐ Rating Distribution</h3>
                  <div className="space-y-2">
                    {Object.entries(userStats.ratingCount)
                      .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
                      .map(([rating, count]) => (
                        <div key={rating} className="flex items-center gap-3">
                          <span className="text-sm font-medium text-gray-700 min-w-[80px]">{rating}-{parseInt(rating) + 99}</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-2 relative">
                            <div 
                              className="bg-purple-500 h-2 rounded-full transition-all duration-300" 
                              style={{width: `${(count / Math.max(...Object.values(userStats.ratingCount))) * 100}%`}}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-purple-600 min-w-[30px] text-right">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {ratingHistory.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">📈 Rating Progress</h3>
                <div className="bg-white p-6 rounded-xl border">
                  <RatingGraph ratingHistory={ratingHistory} />
                </div>
              </div>
            )}

            {recentContests.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">🏆 Recent Contests</h3>
                <div className="bg-white rounded-xl border divide-y">
                  {recentContests.map((contest, index) => (
                    <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                      <div>
                        <a 
                          href={`https://codeforces.com/contest/${contest.contestId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 font-medium text-lg"
                        >
                          {contest.contestName}
                        </a>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span className="font-medium">Rank: {contest.rank}</span>
                          <span className="text-gray-400">•</span>
                          <span>
                            {contest.oldRating} → {contest.newRating}
                          </span>
                          <span className="text-gray-400">•</span>
                          <span className={`font-medium ${contest.ratingChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ({contest.ratingChange >= 0 ? '+' : '-'}{Math.abs(contest.ratingChange)})
                          </span>
                          <span className="text-gray-400">•</span>
                          <span className="text-gray-500">
                            {formatDateTime(contest.ratingUpdateTimeSeconds)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentSubmissions.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">🕒 Recent Solved Problems</h3>
                <div className="bg-white rounded-xl border divide-y">
                  {recentSubmissions.map((problem, index) => (
                    <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                      <div>
                        <a 
                          href={`https://codeforces.com/contest/${problem.contestId}/problem/${problem.index}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 font-medium text-lg"
                        >
                          {problem.contestId}{problem.index} - {problem.name}
                        </a>
                        <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
                          <span className={`px-2 py-1 rounded ${
                            problem.rating && problem.rating <= 1200 ? 'bg-green-100 text-green-800' :
                            problem.rating && problem.rating <= 1800 ? 'bg-yellow-100 text-yellow-800' :
                            problem.rating ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {problem.rating ? `${problem.rating}` : 'Unrated'}
                          </span>
                          <span className="text-gray-500">
                            {formatTime(problem.submissionTime)}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {problem.tags && problem.tags.map((tag, tagIndex) => (
                          <span key={tagIndex} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
