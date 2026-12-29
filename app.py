
import os
import re
import uuid

import psycopg
from psycopg.rows import dict_row

from flask import Flask, render_template, request, jsonify

from sympy import symbols, sympify, solve, simplify, sqrt
from sympy.parsing.sympy_parser import (
    parse_expr,
    standard_transformations,
    implicit_multiplication_application,
    convert_xor
)

app = Flask(__name__)

DATABASE_URL = os.environ.get("DATABASE_URL")

x, y, z = symbols("x y z")

transformations = standard_transformations + (
    implicit_multiplication_application,
    convert_xor
)

local_values = {
    "x": x,
    "y": y,
    "z": z,
    "sqrt": sqrt
}

allowed_names = {"x", "y", "z", "sqrt"}


# MA'LUMOTLAR BAZASI

def get_db():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL sozlanmagan!")

    return psycopg.connect(
        DATABASE_URL,
        row_factory=dict_row,
        sslmode="require"
    )


def init_db():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS students (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                xp INTEGER DEFAULT 0
            )
        """)


init_db()


# MATEMATIK IFODALAR

def calculate(expression):
    expression = expression.replace("^", "**")
    expression = expression.replace("×", "*")
    expression = expression.replace("÷", "/")

    if not re.fullmatch(r"[a-zA-Z0-9+\-*/().,\s]+", expression):
        raise ValueError("Noto‘g‘ri belgi!")

    words = re.findall(r"[a-zA-Z]+", expression)

    for word in words:
        if word not in allowed_names:
            raise ValueError("Noma'lum funksiya!")

    return parse_expr(
        expression,
        local_dict=local_values,
        transformations=transformations
    )


# BOSH SAHIFA

@app.route("/")
def home():
    return render_template("index.html")


# MASALA YECHISH

@app.route("/solve", methods=["POST"])
def solve_math():
    data = request.get_json(silent=True) or {}
    problem = data.get("problem", "").strip()

    if not problem:
        return jsonify({"error": "Misol kiriting!"}), 400

    try:
        if problem.count("=") > 1:
            raise ValueError()

        if "=" in problem:
            left, right = problem.split("=", 1)

            equation = simplify(
                calculate(left) - calculate(right)
            )

            variables = sorted(equation.free_symbols, key=str)

            if not variables:
                answer = "To‘g‘ri" if equation == 0 else "Noto‘g‘ri"
            else:
                solutions = solve(equation, variables[0])

                if not solutions:
                    answer = "Yechim topilmadi"
                else:
                    answer = ", ".join(
                        f"{variables[0]} = {solution}"
                        for solution in solutions
                    )

            explanation = "Tenglama yechildi."

        else:
            result = simplify(calculate(problem))
            answer = str(result)
            explanation = "Ifoda soddalashtirildi."

        return jsonify({
            "answer": answer,
            "explanation": explanation
        })

    except Exception:
        return jsonify({
            "error": "Misolni tekshiring. Uni to‘g‘ri kiriting!"
        }), 400


# O'QUVCHINI RO'YXATDAN O'TKAZISH

@app.route("/api/register", methods=["POST"])
def register_student():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()

    if len(name) < 2 or len(name) > 60:
        return jsonify({
            "error": "Ism 2–60 ta belgidan iborat bo‘lishi kerak."
        }), 400

    student_id = str(uuid.uuid4())

    with get_db() as db:
        db.execute(
            """
            INSERT INTO students (id, name, xp)
            VALUES (%s, %s, 0)
            """,
            (student_id, name)
        )

    return jsonify({
        "id": student_id,
        "name": name,
        "xp": 0
    })


# XP QO'SHISH

@app.route("/api/xp", methods=["POST"])
def update_student_xp():
    data = request.get_json(silent=True) or {}

    student_id = str(data.get("id", ""))
    amount = data.get("amount")

    if type(amount) is not int or amount != 10:
        return jsonify({
            "error": "XP miqdori noto‘g‘ri."
        }), 400

    with get_db() as db:
        student = db.execute(
            "SELECT id FROM students WHERE id = %s",
            (student_id,)
        ).fetchone()

        if not student:
            return jsonify({
                "error": "O‘quvchi topilmadi."
            }), 404

        db.execute(
            "UPDATE students SET xp = xp + 10 WHERE id = %s",
            (student_id,)
        )

        updated = db.execute(
            "SELECT xp FROM students WHERE id = %s",
            (student_id,)
        ).fetchone()

    return jsonify({
        "success": True,
        "xp": updated["xp"]
    })


# UMUMIY REYTING

@app.route("/api/leaderboard", methods=["GET"])
def leaderboard():
    with get_db() as db:
        students = db.execute("""
            SELECT name, xp
            FROM students
            ORDER BY xp DESC, name ASC
            LIMIT 100
        """).fetchall()

    result = []

    for index, student in enumerate(students, start=1):
        xp = student["xp"]

        result.append({
            "rank": index,
            "name": student["name"],
            "xp": xp,
            "level": xp // 100 + 1
        })

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)
