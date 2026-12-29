import java.io.*;
import java.nio.*;
import java.nio.file.*;
import net.minecraft.client.sounds.JOrbisAudioStream;

/** Decodes files with the game's own class and writes what it would hand to the sound card, 16-bit little endian, beside a list of lengths. */
public class GameDecode {
    public static void main(String[] args) throws Exception {
        Path out = Path.of(args[0]);
        for (int i = 1; i < args.length; i++) {
            try (JOrbisAudioStream s = new JOrbisAudioStream(new BufferedInputStream(new FileInputStream(args[i])))) {
                ByteBuffer b = s.readAll();
                byte[] raw = new byte[b.remaining()];
                b.get(raw);
                Files.write(out.resolve(Path.of(args[i]).getFileName() + ".s16"), raw);
                System.out.println(Path.of(args[i]).getFileName() + " " + raw.length / 2 + " " + s.getFormat());
            }
        }
    }
}
