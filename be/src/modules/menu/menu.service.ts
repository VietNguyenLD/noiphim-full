import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

type GenreRow = {
  id: string;
  name: string;
  slug: string;
  count: string;
};

type CountryRow = {
  id: string;
  name: string;
  code: string | null;
  count: string;
};

@Injectable()
export class MenuService {
  constructor(private readonly db: DatabaseService) {}

  async getMenu() {
    try {
      const [genres, countries, years, qualities] = await Promise.all([
        this.getGenres(),
        this.getCountries(),
        this.getYears(),
        this.getQualities(),
      ]);

      return {
        movies: {
          single: { label: 'Phim lẻ', type: 'single' },
          series: { label: 'Phim bộ', type: 'series' },
        },
        genres,
        countries,
        extra: {
          years,
          qualities,
        },
      };
    } catch (error: any) {
      throw new HttpException(
        error?.message || 'Database error',
        error?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private async getGenres() {
    const rows = await this.db.query<GenreRow>(
      `
      SELECT g.id, g.name, g.slug, COUNT(*)::text AS count
      FROM genres g
      JOIN movie_genres mg ON mg.genre_id = g.id
      JOIN movies m ON m.id = mg.movie_id
      WHERE m.is_active = true
      GROUP BY g.id, g.name, g.slug
      HAVING COUNT(*) > 0
      ORDER BY COUNT(*) DESC, g.name ASC;
      `,
    );

    return rows.map((row) => ({
      id: String(row.id),
      name: row.name,
      slug: row.slug,
      count: parseInt(row.count || '0', 10),
    }));
  }

  private async getCountries() {
    const rows = await this.db.query<CountryRow>(
      `
      SELECT c.id, c.name, c.code, COUNT(*)::text AS count
      FROM countries c
      JOIN movie_countries mc ON mc.country_id = c.id
      JOIN movies m ON m.id = mc.movie_id
      WHERE m.is_active = true
      GROUP BY c.id, c.name, c.code
      HAVING COUNT(*) > 0
      ORDER BY COUNT(*) DESC, c.name ASC;
      `,
    );

    return rows.map((row) => ({
      id: String(row.id),
      name: row.name,
      slug: row.code ? String(row.code).toLowerCase() : this.slugify(row.name),
      count: parseInt(row.count || '0', 10),
    }));
  }

  private async getYears() {
    const rows = await this.db.query<{ year: number | null }>(
      `
      SELECT DISTINCT year
      FROM movies
      WHERE year IS NOT NULL
      ORDER BY year DESC
      LIMIT 10;
      `,
    );
    return rows.map((row) => row.year).filter((y): y is number => typeof y === 'number');
  }

  private async getQualities() {
    const rows = await this.db.query<{ quality: string | null }>(
      `
      SELECT DISTINCT quality
      FROM movies
      WHERE quality IS NOT NULL AND quality <> ''
      ORDER BY quality ASC;
      `,
    );
    return rows.map((row) => row.quality).filter((q): q is string => !!q);
  }

  private slugify(input: string) {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
}
