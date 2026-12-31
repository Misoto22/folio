import { Article } from '@misoto22/folio'
import { ProductImage } from '@/components/ProductImage'

const GLASS = [
  { shade: 'First', glass: 'Clear', thick: '2 mm', bulb: '4 W', light: '420 lm', verdict: 'A bare bulb with a hat on' },
  { shade: 'Fourth', glass: 'Frosted', thick: '3 mm', bulb: '6 W', light: '390 lm', verdict: 'Better, but you still see the bulb' },
  { shade: 'Ninth', glass: 'Opal, blown', thick: '3 mm', bulb: '6 W', light: '350 lm', verdict: 'Even all the way to the edge' },
]

/**
 * Three things may leave the 46rem measure, because they are unreadable inside
 * it: a figure, a table, and anything the pipeline marks folio-wide. A table
 * has nothing of its own to scroll in, so wrap it in folio-table-scroll or six
 * columns push the whole page sideways on a phone. The text keeps its measure
 * between them.
 */
export function Example() {
  return (
    <Article>
      <h2>Three shades, measured</h2>
      <p>
        Each was lit for an hour in the same dark room, a metre from a white wall.
        We gave up seventy lumens for light you can sit beside.
      </p>
      <div className="folio-table-scroll" role="region" aria-label="Three shades compared" tabIndex={0}>
        <table>
          <caption className="sr-only">Three shades compared</caption>
          <thead>
            <tr>
              <th scope="col">Shade</th>
              <th scope="col">Glass</th>
              <th scope="col">Thickness</th>
              <th scope="col">Bulb</th>
              <th scope="col">Light</th>
              <th scope="col">What we wrote down</th>
            </tr>
          </thead>
          <tbody>
            {GLASS.map((row) => (
              <tr key={row.shade} className="whitespace-nowrap">
                <th scope="row">{row.shade}</th>
                <td>{row.glass}</td>
                <td>{row.thick}</td>
                <td>{row.bulb}</td>
                <td>{row.light}</td>
                <td>{row.verdict}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figure className="folio-wide">
        <div className="flex h-40 items-end justify-around rounded-(--radius-lg) bg-(--control-fill) sm:h-64 sm:px-6">
          <ProductImage id="carafe" className="size-20 sm:size-44" />
          <ProductImage id="lamp" className="size-32 sm:size-64" />
          <ProductImage id="speaker" className="size-24 sm:size-48" />
        </div>
        <figcaption>The ninth, among the things it has to live with.</figcaption>
      </figure>
    </Article>
  )
}
