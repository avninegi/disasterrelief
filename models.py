import sqlite3
import os

def get_conn():
    base_dir = os.path.dirname(__file__)
    db_path = os.path.join(base_dir, 'db.sqlite3')
    return sqlite3.connect(db_path)
def rows_to_dicts(rows):
    """Convert SQLite rows (tuples) to list of dicts with column names."""
    if not rows:
        return []
    # Get column names from cursor description
    conn = get_conn()
    cur = conn.cursor()
    cur.execute('PRAGMA table_info(zones)')
    colnames = [c[1] for c in cur.fetchall()]
    conn.close()
    # Match each tuple to a dict using those column names
    return [dict(zip(colnames, r)) for r in rows]
