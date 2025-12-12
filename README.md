# 🏆 Kicker Tournament

A beautiful, interactive web application for organizing Table Football (Kicker) tournaments with automatic bracket generation and match tracking.

![Table Football Tournament](https://img.shields.io/badge/Kicker-Tournament-green?style=for-the-badge)

## ✨ Features

- **Flexible Player Registration**: Add 2-32 players/teams to your tournament
- **Automatic Bracket Generation**: Creates proper single-elimination brackets with seeding
- **Bye Handling**: Automatically handles byes when player count isn't a power of 2
- **Interactive Score Entry**: User-friendly interface for entering match scores
- **Real-time Bracket Updates**: See the tournament progress live
- **Winner Celebration**: Beautiful celebration screen when a champion is crowned
- **Responsive Design**: Works great on desktop, tablet, and mobile
- **Table Football Theme**: Beautiful green field-inspired design

## 🚀 Quick Start

### Option 1: Direct File Open
Simply open `index.html` in your web browser:
- Double-click on `index.html`, or
- Right-click → Open with → Your preferred browser

### Option 2: Using a Local Server (Recommended)

#### Using Python:
```bash
# Python 3
cd /path/to/Kicker
python -m http.server 8000

# Then open http://localhost:8000 in your browser
```

#### Using Node.js:
```bash
# Install serve globally (one-time)
npm install -g serve

# Run the server
cd /path/to/Kicker
serve .

# Then open http://localhost:3000 in your browser
```

#### Using VS Code Live Server:
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## 📖 How to Use

### 1. Register Players
- Enter player or team names in the input field
- Click "Add Player" or press Enter
- Add at least 2 players (recommended: 4, 8, 16, or 32 for balanced brackets)
- Remove players by clicking the × button on their tag

### 2. Start Tournament
- Click "Start Tournament" when all players are registered
- Players will be randomly seeded into the bracket
- If the number of players isn't a power of 2, byes will be automatically assigned

### 3. Play Matches
- Matches that are ready to play are highlighted in gold
- Click "Play Match" to enter the score
- Use the +/- buttons or type directly to set scores
- Click "Submit Result" to record the winner
- The winner automatically advances to the next round

### 4. Crown the Champion
- Continue until the final match is complete
- Celebrate with the winner screen!
- Start a new tournament anytime

## 🎨 Tournament Bracket Sizes

| Players | Bracket Size | Byes |
|---------|--------------|------|
| 2       | 2            | 0    |
| 3-4     | 4            | 0-1  |
| 5-8     | 8            | 0-3  |
| 9-16    | 16           | 0-7  |
| 17-32   | 32           | 0-15 |

## 🛠️ Project Structure

```
Kicker/
├── index.html      # Main HTML structure
├── styles.css      # Styling and animations
├── script.js       # Tournament logic
└── README.md       # Documentation
```

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## 📱 Mobile Support

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🎯 Tips for Best Experience

1. **Power of 2 Players**: For the most balanced tournament, use 4, 8, 16, or 32 players
2. **Unique Names**: Each player/team must have a unique name
3. **Full Screen**: Use full-screen mode for the best bracket viewing experience
4. **Score Rules**: Ties are not allowed - every match must have a winner

## 🤝 Contributing

Feel free to fork and improve! Some ideas:
- Add double elimination mode
- Save/load tournament state
- Add player statistics
- Sound effects
- Print bracket functionality

## 📄 License

MIT License - Feel free to use for your tournaments!

---

Made with ❤️ for Table Football Enthusiasts

**Let the games begin! ⚽**
