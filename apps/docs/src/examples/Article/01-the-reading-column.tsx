import { Article } from '@misoto22/folio'
import { ProductImage } from '@/components/ProductImage'

/**
 * A story as it would be published. Everything here is plain HTML inside one
 * Article, because the input is usually a string from a Markdown pipeline and
 * there is no component to hang a class on. The rhythm is a direct-child rule,
 * so a div wrapped round a run of paragraphs costs all of them their spacing.
 * It sets a measure and not a layout: centre it with the parent. The opening
 * paragraph is marked with p.lead, never guessed.
 */
export function Example() {
  return (
    <Article>
      <h2 id="nine-shades">The ninth shade was the one</h2>
      <p className="lead">
        A lamp is mostly its light, and light is the one part you cannot draw.
        So we made the shade eight times before we liked what it did to a wall.
      </p>
      <figure>
        <div className="grid h-72 place-items-center rounded-(--radius-lg) bg-(--control-fill)">
          <ProductImage id="lamp" className="size-72" />
        </div>
        <figcaption>The finished lamp, dimmed to a third.</figcaption>
      </figure>
      <p>
        The first shades were clear glass, and they were cruel: every bulb showed
        as a hard white point. Opal glass spreads it, but too thick and the room
        goes grey. We ended at <strong>three millimetres</strong>, blown rather
        than pressed, by <a href="#nine-shades">a workshop outside Porto</a>.
      </p>
      <blockquote>
        You notice a bad lamp all evening. You should not notice a good one.
        <cite>Rui Matos, glassblower</cite>
      </blockquote>
      <h3>What we kept from the others</h3>
      <ul>
        <li>The brass stem from the third, because it warms up with the bulb.</li>
        <li>The dimmer from the sixth, moved to where a hand already rests.</li>
      </ul>
    </Article>
  )
}
