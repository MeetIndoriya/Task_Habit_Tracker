import sys

def extract_procedures(input_file, output_file):
    with open(input_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    out_lines = []
    in_proc = False
    for line in lines:
        upper_line = line.strip().upper()
        if upper_line.startswith('CREATE OR ALTER PROCEDURE') or upper_line.startswith('CREATE PROCEDURE'):
            in_proc = True
        
        # also capture comments right before it if we can, but simple is fine
        if in_proc:
            out_lines.append(line)
        
        if in_proc and upper_line == 'GO':
            out_lines.append('\n')
            in_proc = False

    with open(output_file, 'w', encoding='utf-8') as f:
        f.writelines(out_lines)
    print(f"Extracted to {output_file}")

if __name__ == '__main__':
    extract_procedures('database/schema.sql', 'database/supabase_procedures_schema.sql')
    extract_procedures('database/notifications_schema.sql', 'database/supabase_procedures_notifications.sql')
