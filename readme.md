# Tredence HR Workflow Designer

A submission-ready prototype built for the **Tredence Full Stack Engineering Intern Case Study**.

This project is a mini **HR Workflow Designer Module** where HR admins can visually create, configure, validate, and simulate workflows such as:

- Employee Onboarding
- Leave Approval
- Document Verification
- Automated Email / Document Actions

Built using **React + React Flow + Tailwind CSS**.

---

## 🚀 Features

### Workflow Canvas
- Interactive drag-and-drop workflow builder
- Connect nodes with edges
- Delete nodes / edges
- Zoom / pan / minimap
- Grid snapping

### Node Types
- Start Node
- Task Node
- Approval Node
- Automated Step Node
- End Node

### Sidebar Palette
- Drag Task
- Drag Approval
- Drag Automation
- Add nodes with one click

### Configuration Panel
Dynamic forms based on selected node type.

### Validation
- Exactly one Start node required
- At least one End node required

### Sandbox Simulation
Run mock workflow execution logs.

### Undo Support
Revert previous graph changes.

### Export JSON
Export full workflow graph structure.

---

## 🛠️ Tech Stack

- React.js
- React Flow
- Tailwind CSS
- JavaScript (ES6+)
- Vite

---

## 📁 Folder Structure

```text
tredence-workflow/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
├── public/
├── package.json
├── vite.config.js
```

---

## ⚙️ Installation

```bash
npm install
npm run dev
```

Open: `http://localhost:5173`

---

## 🎯 How to Use

1. Use left sidebar to add or drag nodes.
2. Connect nodes on canvas.
3. Select node to edit config.
4. Click **Run Sandbox** to simulate.
5. Use **Undo** to revert changes.
6. Use **Export JSON** to view workflow data.

---

## 💡 Design Decisions

- React Flow used for scalable node graph system.
- Tailwind CSS for rapid modern UI.
- Dynamic forms improve extensibility.
- Lightweight prototype optimized for case study timeline.

---

## 🔮 Future Improvements

- Redo support
- Persistent storage
- Real API integration
- Cycle detection
- Templates
- Role-based access
- Authentication

---

## 👨‍💻 Developed By

**Namee Jain**

For Tredence Internship Submission.

