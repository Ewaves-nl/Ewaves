-- Make licence ages / kW limits in blog posts consistent with RDW: AM 16; A1 18 (<=11 kW, <0,1 kW/kg); A2 20 (<=35 kW, max 0,2 kW/kg); A 21 with code 80 below 24 without 2 years A2.
UPDATE public.blog_posts SET content = replace(replace(replace(content,
  $q$<td>L3e A1 (tot 11 kW)</td>$q$, $q$<td>L3e A1 (tot 11 kW en minder dan 0,1 kW/kg)</td>$q$),
  $q$<td>L3e A2 (tot 35 kW)</td>$q$, $q$<td>L3e A2 (tot 35 kW en max. 0,2 kW/kg)</td>$q$),
  $q$<td>24 jaar (of via getrapt)</td>
</tr>
</tbody>
</table>$q$, $q$<td>21 jaar; ben je jonger dan 24 en heb je nog geen 2 jaar A2, dan krijg je eerst code 80 (alleen A1/A2-motoren)</td>
</tr>
</tbody>
</table>
<p>Bron: <a href="https://www.rdw.nl/het-rijbewijs/over-het-rijbewijs/rijbewijscategorieen" target="_blank" rel="noopener">RDW – rijbewijscategorieën</a>.</p>$q$),
  updated_at = now()
WHERE slug = 'elektrische-crosser-kenteken-2026';

UPDATE public.blog_posts SET content = replace(replace(replace(replace(content,
  $q$<strong>A1, A2 of A rijbewijs</strong> (vanaf 18 jaar).$q$, $q$<strong>A1, A2 of A rijbewijs</strong> (A1 vanaf 18 jaar, A2 vanaf 20 jaar, A vanaf 21 jaar; zie de tabel hieronder).$q$),
  $q$<tr><td>L3e A1</td><td>tot 11 kW</td><td>A1</td><td>18+</td></tr>$q$, $q$<tr><td>L3e A1</td><td>tot 11 kW en minder dan 0,1 kW/kg</td><td>A1</td><td>18+</td></tr>$q$),
  $q$<tr><td>L3e A2</td><td>tot 35 kW</td><td>A2</td><td>18+</td></tr>$q$, $q$<tr><td>L3e A2</td><td>tot 35 kW en max. 0,2 kW/kg</td><td>A2</td><td>20+</td></tr>$q$),
  $q$<tr><td>L3e A</td><td>onbeperkt</td><td>A</td><td>24+ of A2 stap</td></tr>
</tbody></table>$q$, $q$<tr><td>L3e A</td><td>onbeperkt</td><td>A</td><td>21+; ben je jonger dan 24 en heb je nog geen 2 jaar A2, dan krijg je eerst code 80 (alleen A1/A2-motoren)</td></tr>
</tbody></table>
<p>Bron: <a href="https://www.rdw.nl/het-rijbewijs/over-het-rijbewijs/rijbewijscategorieen" target="_blank" rel="noopener">RDW – rijbewijscategorieën</a>.</p>$q$),
  updated_at = now()
WHERE slug = 'e-crosser-kenteken-l1e-l3e-uitleg';

UPDATE public.blog_posts SET content = replace(replace(replace(content,
  $q$<li><strong>A1</strong> – lichte motor tot maximaal 11 kW. Praktijkexamen vanaf 18 jaar.</li>$q$, $q$<li><strong>A1</strong> – lichte motor tot maximaal 11 kW en minder dan 0,1 kW/kg. Praktijkexamen vanaf 18 jaar.</li>$q$),
  $q$<li><strong>A2</strong> – middelzware motor tot maximaal 35 kW. Praktijkexamen vanaf 20 jaar.</li>$q$, $q$<li><strong>A2</strong> – middelzware motor tot maximaal 35 kW en max. 0,2 kW/kg. Praktijkexamen vanaf 20 jaar.</li>$q$),
  $q$<li><strong>A</strong> – zware motor.</li></ul>$q$, $q$<li><strong>A</strong> – zware motor. Rijbewijs A vanaf 21 jaar; ben je jonger dan 24 en heb je nog geen 2 jaar A2, dan krijg je eerst code 80 (alleen A1/A2-motoren). Bron: <a href="https://www.rdw.nl/het-rijbewijs/over-het-rijbewijs/rijbewijscategorieen" target="_blank" rel="noopener">RDW – rijbewijscategorieën</a>.</li></ul>$q$),
  updated_at = now()
WHERE slug = 'e-ride-pro-kenteken-l1e-l3e-rijbewijs';

UPDATE public.blog_posts SET content = replace(replace(content,
  $q$mag rijden op een L3e-A1 (tot 11 kW), zoals$q$, $q$mag rijden op een L3e-A1 (tot 11 kW en minder dan 0,1 kW/kg), zoals$q$),
  $q$<li><strong>20 jaar (na 2 jaar A2)</strong> of <strong>24 jaar direct</strong> — A-rijbewijs → geen vermogenslimiet</li>$q$, $q$<li><strong>20 jaar</strong> — A2-rijbewijs → tot 35 kW en max. 0,2 kW/kg</li>
<li><strong>21 jaar</strong> — A-rijbewijs → geen vermogenslimiet. Ben je jonger dan 24 en heb je nog geen 2 jaar A2, dan krijg je eerst code 80 (alleen A1/A2-motoren). Bron: <a href="https://www.rdw.nl/het-rijbewijs/over-het-rijbewijs/rijbewijscategorieen" target="_blank" rel="noopener">RDW – rijbewijscategorieën</a></li>$q$),
  updated_at = now()
WHERE slug = 'hoe-oud-moet-je-zijn-voor-een-elektrische-crossmotor';