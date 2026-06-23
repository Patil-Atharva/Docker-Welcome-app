from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# ----------------------------------------------------
# 1. DATA DICTIONARIES
# ----------------------------------------------------

LANGUAGES_DATA = {
    "python": {
        "name": "Python",
        "creator": "Guido van Rossum (1991)",
        "philosophy": "Readability, simplicity, and 'one obvious way to do it'.",
        "bio": "An interpreted, high-level, general-purpose language that has become the gold standard for data science, machine learning, and rapid backend scripting.",
        "code": "print(\"Hello, World!\")",
        "terminal_sequence": [
            {"type": "input", "text": "python main.py"},
            {"type": "info", "text": "[System] Launching Python interpreter..."},
            {"type": "info", "text": "[System] Loading main.py module..."},
            {"type": "success", "text": "Hello, World!"},
            {"type": "system", "text": "Process finished with exit code 0 (elapsed: 0.03s)"}
        ]
    },
    "javascript": {
        "name": "JavaScript",
        "creator": "Brendan Eich (1995)",
        "philosophy": "Event-driven, asynchronous, and run-everywhere flexibility.",
        "bio": "The language that powers the web. From interactive web pages to massive server runtimes with Node.js, JavaScript is the fuel of modern client-side and server-side apps.",
        "code": "console.log(\"Hello, World!\");",
        "terminal_sequence": [
            {"type": "input", "text": "node index.js"},
            {"type": "info", "text": "[V8 Engine] Initializing environment..."},
            {"type": "success", "text": "Hello, World!"},
            {"type": "system", "text": "Process finished with exit code 0 (elapsed: 0.04s)"}
        ]
    },
    "go": {
        "name": "Go",
        "creator": "Google / Rob Pike, Ken Thompson, Robert Griesemer (2009)",
        "philosophy": "Minimalist, concurrent, and blazing fast compiles.",
        "bio": "Designed at Google to build scalable network services. Famous for goroutines, robust standard libraries, and compiling directly to incredibly fast machine binaries.",
        "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Hello, World!\")\n}",
        "terminal_sequence": [
            {"type": "input", "text": "go run main.go"},
            {"type": "info", "text": "[Go Compiler] Compiling main package..."},
            {"type": "info", "text": "[Go Compiler] Linking object files..."},
            {"type": "success", "text": "Hello, World!"},
            {"type": "system", "text": "Process finished with exit code 0 (elapsed: 0.12s)"}
        ]
    },
    "rust": {
        "name": "Rust",
        "creator": "Graydon Hoare / Mozilla (2010)",
        "philosophy": "Fearless concurrency, zero-cost abstractions, and absolute memory safety.",
        "bio": "A modern systems programming language that achieves bare-metal speed without the risk of segfaults, thanks to its strict 'borrow checker' compiler engine.",
        "code": "fn main() {\n    println!(\"Hello, World!\");\n}",
        "terminal_sequence": [
            {"type": "input", "text": "cargo run --release"},
            {"type": "info", "text": "   Compiling hello_world v0.1.0 (release)..."},
            {"type": "info", "text": "    Finished release [optimized] target(s) in 0.82s"},
            {"type": "info", "text": "     Running `target/release/hello_world`"},
            {"type": "success", "text": "Hello, World!"},
            {"type": "system", "text": "Process finished with exit code 0 (elapsed: 0.01s)"}
        ]
    },
    "cpp": {
        "name": "C++",
        "creator": "Bjarne Stroustrup (1985)",
        "philosophy": "Direct hardware control, object-oriented efficiency, and peak performance.",
        "bio": "The foundation of game engines, operating systems, and high-performance engineering suites. It puts the developer in complete control of memory and hardware resources.",
        "code": "#include <iostream>\n\nint main() {\n    std::cout << \"Hello, World!\" << std::endl;\n    return 0;\n}",
        "terminal_sequence": [
            {"type": "input", "text": "g++ main.cpp -o main && ./main"},
            {"type": "info", "text": "[G++] Compiling source to binary..."},
            {"type": "info", "text": "[G++] Executing ./main..."},
            {"type": "success", "text": "Hello, World!"},
            {"type": "system", "text": "Process finished with exit code 0 (elapsed: 0.05s)"}
        ]
    }
}

GREETINGS_DATA = [
    {
        "lang": "English",
        "text": "Hello, World!",
        "phonetic": "/həˈloʊ wɜːrld/",
        "flag": "🇺🇸",
        "fact": "The default starting phrase for programmers, popularized by Brian Kernighan in the C programming book (1978)."
    },
    {
        "lang": "Spanish",
        "text": "¡Hola, Mundo!",
        "phonetic": "/ˈola ˈmundo/",
        "flag": "🇪🇸",
        "fact": "Spanish is the second most spoken native language in the world, utilizing opening punctuation marks (¡)."
    },
    {
        "lang": "Japanese",
        "text": "こんにちは、世界！",
        "phonetic": "Ko-n-ni-chi-wa, Se-ka-i!",
        "flag": "🇯🇵",
        "fact": "Written in Hiragana (こんにちは) and Kanji (世界), which translates literally to 'Good day, Earth!'."
    },
    {
        "lang": "Hindi",
        "text": "नमस्ते दुनिया!",
        "phonetic": "Namaste Duniya!",
        "flag": "🇮🇳",
        "fact": "'Namaste' is a greeting of respect derived from Sanskrit, literally meaning 'I bow to the divine in you'."
    },
    {
        "lang": "French",
        "text": "Bonjour, le Monde!",
        "phonetic": "/bɔ̃ʒuʁ lə mɔ̃d/",
        "flag": "🇫🇷",
        "fact": "Uses the standard French greeting 'Bonjour' (Good day/Hello) combined with 'le Monde' (the World)."
    },
    {
        "lang": "Arabic",
        "text": "مرحباً بالعالم!",
        "phonetic": "Marhaban Bil-alam!",
        "flag": "🇸🇦",
        "fact": "Written from right-to-left. 'Marhaban' stems from 'Rahb', which means welcoming someone to a wide, open space."
    }
]

DOCKER_STEPS_DATA = [
    {
        "id": "step_base",
        "instruction": "FROM python:3.11-slim",
        "title": "1. Base Image Layer",
        "desc": "Pulls a lightweight, minimal Python 3.11 environment built on Debian. This container is independent of the host OS and has only what is needed to run Python.",
        "icon": "📦"
    },
    {
        "id": "step_workdir",
        "instruction": "WORKDIR /app",
        "title": "2. Working Directory Setup",
        "desc": "Creates a secure folder named `/app` inside the container's isolated filesystem. All subsequent operations are executed relative to this path.",
        "icon": "📁"
    },
    {
        "id": "step_deps",
        "instruction": "COPY requirements.txt .\nRUN pip install -r requirements.txt",
        "title": "3. Dependency Installation",
        "desc": "Copies only `requirements.txt` first and runs package installation. Docker caches this layer, meaning future builds won't reinstall packages unless `requirements.txt` changes!",
        "icon": "⚡"
    },
    {
        "id": "step_copy",
        "instruction": "COPY . .",
        "title": "4. Copy Application Files",
        "desc": "Copies the rest of the local code (Flask backend, CSS/JS static files, Jinja templates) into the `/app` folder inside the container layer.",
        "icon": "📂"
    },
    {
        "id": "step_ports",
        "instruction": "EXPOSE 5000",
        "title": "5. Port Exposure",
        "desc": "Informs Docker that the container listens on port 5000 at runtime. This acts as documentation and prepares the port to be mapped to the outside host network.",
        "icon": "🔌"
    },
    {
        "id": "step_cmd",
        "instruction": "CMD [\"python\", \"app.py\"]",
        "title": "6. Startup Execution Command",
        "desc": "Specifies the default executable command when the container is run. Starts our Flask web server dynamically inside the sandboxed environment.",
        "icon": "🚀"
    }
]

# ----------------------------------------------------
# 2. ROUTES
# ----------------------------------------------------

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/languages')
def get_languages():
    lang = request.args.get('lang')
    if lang:
        lang_lower = lang.lower()
        if lang_lower in LANGUAGES_DATA:
            return jsonify(LANGUAGES_DATA[lang_lower])
        return jsonify({"error": "Language not found"}), 404
    
    # Return brief metadata list if no language specified
    return jsonify([
        {"id": key, "name": val["name"]} 
        for key, val in LANGUAGES_DATA.items()
    ])

@app.route('/api/greetings')
def get_greetings():
    return jsonify(GREETINGS_DATA)

@app.route('/api/docker-steps')
def get_docker_steps():
    return jsonify(DOCKER_STEPS_DATA)

# Disable caching of static files during development
@app.after_request
def add_header(r):
    r.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    r.headers["Pragma"] = "no-cache"
    r.headers["Expires"] = "0"
    return r

# ----------------------------------------------------
# 3. RUNNER
# ----------------------------------------------------

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
