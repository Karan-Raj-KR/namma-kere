import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Home, MapPin } from 'lucide-react';
import { Cat, LakeArt, PawTrail } from '../components/Illustrations';

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container not-found__grid">
        <div className="not-found__copy">
          <p className="eyebrow">
            <span className="eyebrow__dot" /> 404
          </p>
          <h1>
            This lake is not
            <br />
            <span className="hand">on our map.</span>
          </h1>
          <p>
            The page you followed does not exist, or it moved while you were walking. Kari has
            checked the bund twice.
          </p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--dark">
              <Home size={17} /> Back home
            </Link>
            <Link to="/lakes" className="btn btn--outline">
              <MapPin size={17} /> Browse the lakes
            </Link>
          </div>
          <Link to="/lakes" className="text-link not-found__back">
            <ArrowLeft size={15} /> Or start from the directory <ArrowRight size={15} />
          </Link>
        </div>

        <div className="not-found__art">
          <LakeArt seed="missing-lake" cat />
          <div className="not-found__badge">
            <span className="hand">lost?</span>
            <strong>Follow the paws.</strong>
          </div>
          <PawTrail className="not-found__paws" />
          <Cat pose="peek" eyes className="not-found__cat" />
        </div>
      </div>
    </section>
  );
}
