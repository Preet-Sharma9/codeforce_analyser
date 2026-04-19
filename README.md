# 📊 Codeforces Analyzer

A beautiful and responsive React web application that analyzes Codeforces user statistics without requiring login. Simply enter a username to get comprehensive insights about their problem-solving performance.

## 🚀 Features

### 📈 Problem Statistics
- **Total Problems Solved**: See the complete count of unique problems solved
- **Difficulty Breakdown**: 
  - Easy (≤1200 rating)
  - Medium (1201-1800 rating) 
  - Hard (>1800 rating)
- **Visual Progress Bars**: Beautiful animated bars showing distribution

### 🎯 Topic Analysis
- **Top 10 Topics**: Most frequently solved problem categories
- **Topic Count**: Number of problems solved per topic
- **Visual Topic Cards**: Clean, organized display of problem topics

### ⭐ Rating Distribution
- **Rating Ranges**: Problems grouped by rating ranges (800-899, 900-999, etc.)
- **Visual Charts**: Bar charts showing problem distribution across ratings
- **Performance Insights**: Understand difficulty progression

### 🕒 Recent Activity
- **Recent Submissions**: Last 10 unique problems solved
- **Problem Details**: Direct links to Codeforces problems
- **Tags & Metadata**: Problem tags, ratings, and submission dates
- **Clickable Links**: Direct navigation to problem statements

### 👤 User Profile
- **User Information**: Handle, current rating, max rating
- **Rank Display**: Current Codeforces rank
- **Clean Profile Header**: Well-organized user details

## 🛠️ Technologies Used

- **React 19**: Modern React with functional components and hooks
- **HTML5**: Semantic markup structure
- **CSS3**: Advanced styling with gradients, animations, and responsive design
- **JavaScript ES6+**: Modern JavaScript features
- **Codeforces API**: Real-time data fetching from official API
- **Responsive Design**: Mobile-first approach with CSS Grid and Flexbox

## 🏃‍♂️ Quick Start

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd codeforces-analyzer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

This creates an optimized build in the `build` folder ready for deployment.

## 🎨 Design Features

### Visual Design
- **Modern UI**: Clean, professional interface with subtle animations
- **Color-coded Difficulty**: Green (Easy), Orange (Medium), Red (Hard)
- **Gradient Backgrounds**: Beautiful color gradients throughout
- **Smooth Animations**: Hover effects and transitions
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile

### User Experience
- **No Login Required**: Just enter a username to get started
- **Real-time Data**: Fresh data directly from Codeforces API
- **Error Handling**: Clear error messages for invalid usernames
- **Loading States**: Visual feedback during data fetching
- **Interactive Elements**: Hover effects and clickable links

## 📱 Responsive Design

The application is fully responsive and works seamlessly across:
- **Desktop**: Full-featured layout with multi-column grids
- **Tablet**: Optimized layout with adjusted spacing
- **Mobile**: Single-column layout with touch-friendly interfaces

## 🔗 API Integration

The app uses the official Codeforces API endpoints:
- `https://codeforces.com/api/user.info` - User profile information
- `https://codeforces.com/api/user.status` - User submission history

### Data Processing
- **Deduplication**: Only counts unique problems (no duplicate submissions)
- **Filtering**: Focuses on accepted submissions only
- **Categorization**: Intelligent grouping by difficulty and topics
- **Sorting**: Chronological ordering for recent submissions

## 🎯 Usage Tips

1. **Enter Username**: Type any valid Codeforces handle
2. **Wait for Analysis**: The app fetches and processes all submission data
3. **Explore Statistics**: Navigate through different sections of analytics
4. **Click Problem Links**: Direct access to problem statements on Codeforces
5. **Mobile Friendly**: Use on any device for on-the-go analysis

## 🤝 Contributing

Feel free to contribute to this project by:
- Reporting bugs
- Suggesting new features
- Submitting pull requests
- Improving documentation

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- **Codeforces**: For providing the excellent API
- **React Team**: For the amazing framework
- **Open Source Community**: For inspiration and resources

---

**Happy Coding! 🚀**

*Made with ❤️ for the competitive programming community*
